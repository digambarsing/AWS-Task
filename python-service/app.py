from flask import Flask, request, jsonify
import os
from dotenv import load_dotenv
from aws_service import AwsService
from datetime import datetime, timedelta

load_dotenv()

app = Flask(__name__)
PORT = int(os.getenv('PORT', 5001))
BACKEND_API_URL = os.getenv('BACKEND_API_URL', 'http://localhost:5000')

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'Python microservice is running'})

@app.route('/sync', methods=['POST'])
def sync_billing_data():
    """Sync billing data from AWS"""
    try:
        data = request.json
        account_id = data.get('accountId')
        user_id = data.get('userId')
        access_key = data.get('accessKey')
        secret_key = data.get('secretKey')
        
        print(f'[v0] Syncing account {account_id} for user {user_id}')
        
        # Initialize AWS service
        aws_service = AwsService(
            access_key=access_key,
            secret_key=secret_key,
            region=os.getenv('AWS_REGION', 'us-east-1')
        )
        
        # Get billing records
        records = aws_service.get_billing_records(days_back=30)
        
        return jsonify({
            'success': True,
            'records': records,
            'message': f'Successfully synced {len(records)} billing records'
        })
    except Exception as e:
        print(f'[v0] Sync error: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/accounts', methods=['GET'])
def get_accounts():
    """Get AWS accounts from organization"""
    try:
        access_key = request.args.get('accessKey')
        secret_key = request.args.get('secretKey')
        
        aws_service = AwsService(
            access_key=access_key,
            secret_key=secret_key,
            region=os.getenv('AWS_REGION', 'us-east-1')
        )
        
        accounts = aws_service.get_accounts()
        
        return jsonify({
            'success': True,
            'accounts': accounts
        })
    except Exception as e:
        print(f'[v0] Get accounts error: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/cost-and-usage', methods=['POST'])
def get_cost_and_usage():
    """Get cost and usage data"""
    try:
        data = request.json
        days_back = data.get('daysBack', 30)
        access_key = data.get('accessKey')
        secret_key = data.get('secretKey')
        
        aws_service = AwsService(
            access_key=access_key,
            secret_key=secret_key,
            region=os.getenv('AWS_REGION', 'us-east-1')
        )
        
        cost_data = aws_service.get_cost_and_usage(days_back=days_back)
        
        if not cost_data:
            return jsonify({'success': False, 'error': 'Failed to fetch cost data'}), 500
        
        return jsonify({
            'success': True,
            'data': cost_data
        })
    except Exception as e:
        print(f'[v0] Cost and usage error: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/summary', methods=['POST'])
def get_summary():
    """Get billing summary"""
    try:
        data = request.json
        days_back = data.get('daysBack', 30)
        access_key = data.get('accessKey')
        secret_key = data.get('secretKey')
        
        aws_service = AwsService(
            access_key=access_key,
            secret_key=secret_key,
            region=os.getenv('AWS_REGION', 'us-east-1')
        )
        
        records = aws_service.get_billing_records(days_back=days_back)
        
        # Calculate summary
        total_cost = sum(r['cost'] for r in records)
        avg_daily = total_cost / days_back if days_back > 0 else 0
        estimated_monthly = avg_daily * 30
        
        services = {}
        for record in records:
            service = record['service']
            if service not in services:
                services[service] = 0
            services[service] += record['cost']
        
        return jsonify({
            'success': True,
            'summary': {
                'totalCost': round(total_cost, 2),
                'avgDailyCost': round(avg_daily, 2),
                'estimatedMonthly': round(estimated_monthly, 2),
                'services': services,
                'recordCount': len(records),
            }
        })
    except Exception as e:
        print(f'[v0] Summary error: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def server_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    print(f'[v0] Starting Python microservice on port {PORT}')
    app.run(debug=os.getenv('FLASK_ENV') == 'development', port=PORT, host='0.0.0.0')
