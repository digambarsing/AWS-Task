import boto3
import json
from datetime import datetime, timedelta
from decimal import Decimal

class AwsService:
    def __init__(self, access_key=None, secret_key=None, region='us-east-1'):
        self.region = region
        
        if access_key and secret_key:
            self.ce_client = boto3.client(
                'ce',
                region_name=region,
                aws_access_key_id=access_key,
                aws_secret_access_key=secret_key
            )
            self.org_client = boto3.client(
                'organizations',
                region_name=region,
                aws_access_key_id=access_key,
                aws_secret_access_key=secret_key
            )
        else:
            self.ce_client = boto3.client('ce', region_name=region)
            self.org_client = boto3.client('organizations', region_name=region)
    
    def get_cost_and_usage(self, days_back=30):
        """Fetch cost and usage data from AWS"""
        try:
            end_date = datetime.utcnow().date()
            start_date = end_date - timedelta(days=days_back)
            
            response = self.ce_client.get_cost_and_usage(
                TimePeriod={
                    'Start': start_date.isoformat(),
                    'End': end_date.isoformat(),
                },
                Granularity='DAILY',
                Metrics=['UnblendedCost'],
                GroupBy=[
                    {'Type': 'DIMENSION', 'Key': 'SERVICE'},
                    {'Type': 'DIMENSION', 'Key': 'REGION'},
                ],
            )
            
            return self._parse_cost_data(response)
        except Exception as e:
            print(f'[v0] Error fetching cost data: {e}')
            return None
    
    def get_accounts(self):
        """Get all AWS accounts in the organization"""
        try:
            response = self.org_client.list_accounts()
            accounts = []
            
            for account in response.get('Accounts', []):
                accounts.append({
                    'accountId': account['Id'],
                    'accountName': account['Name'],
                    'email': account['Email'],
                    'status': account['Status'],
                })
            
            return accounts
        except Exception as e:
            print(f'[v0] Error fetching accounts: {e}')
            return []
    
    def get_billing_records(self, days_back=30):
        """Get billing records for the specified period"""
        try:
            end_date = datetime.utcnow().date()
            start_date = end_date - timedelta(days=days_back)
            
            response = self.ce_client.get_cost_and_usage(
                TimePeriod={
                    'Start': start_date.isoformat(),
                    'End': end_date.isoformat(),
                },
                Granularity='DAILY',
                Metrics=['UnblendedCost', 'UsageQuantity'],
                GroupBy=[
                    {'Type': 'DIMENSION', 'Key': 'SERVICE'},
                    {'Type': 'DIMENSION', 'Key': 'REGION'},
                ],
            )
            
            records = []
            
            for result in response['ResultsByTime']:
                date = result['TimePeriod']['Start']
                
                for group in result['Groups']:
                    service = group['Keys'][0]
                    region = group['Keys'][1]
                    cost = float(group['Metrics']['UnblendedCost']['Amount'])
                    usage = group['Metrics'].get('UsageQuantity', {}).get('Amount', 0)
                    
                    if cost > 0:
                        records.append({
                            'date': date,
                            'service': service,
                            'region': region,
                            'cost': cost,
                            'usageAmount': float(usage),
                        })
            
            return records
        except Exception as e:
            print(f'[v0] Error fetching billing records: {e}')
            return []
    
    def _parse_cost_data(self, response):
        """Parse AWS cost data into usable format"""
        data = {
            'daily_costs': [],
            'services': {},
            'total_cost': 0,
        }
        
        for result in response['ResultsByTime']:
            date = result['TimePeriod']['Start']
            daily_cost = 0
            
            for group in result['Groups']:
                service = group['Keys'][0]
                cost = float(group['Metrics']['UnblendedCost']['Amount'])
                daily_cost += cost
                
                if service not in data['services']:
                    data['services'][service] = 0
                data['services'][service] += cost
            
            data['daily_costs'].append({
                'date': date,
                'cost': round(daily_cost, 2),
            })
            data['total_cost'] += daily_cost
        
        data['total_cost'] = round(data['total_cost'], 2)
        
        return data
