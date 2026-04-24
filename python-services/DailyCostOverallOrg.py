import requests
from datetime import datetime, timedelta
import boto3
import pandas as pd
import os
from dotenv import load_dotenv

client = boto3.client(
    "organizations",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION", "us-east-1")
)

# =====================================================
# AUTO-GENERATE LAST 2 MONTH DATE RANGE
# =====================================================
def get_last_2_months_range():
    today = datetime.today()

    # End date = yesterday
    end_date = (today - timedelta(days=1)).strftime("%Y-%m-%d")

    # Start date = 60 days before end date
    start_date = (today - timedelta(days=60)).strftime("%Y-%m-%d")

    return start_date, end_date


# =====================================================
# FETCH DAILY COST
# =====================================================
def get_daily_org_cost(start_date, end_date):
    response = client.get_cost_and_usage(
        TimePeriod={
            'Start': start_date,
            'End': end_date
        },
        Granularity='DAILY',
        Metrics=['UnblendedCost'],
        Filter={
            "Not": {
                "Dimensions": {
                    "Key": "RECORD_TYPE",
                    "Values": [
                        "Tax",
                        "Bundled Discount",
                        "Distributor Discount",
                        "Credit"
                    ]
                }
            }
        }
    )

    daily_costs = []

    for day_data in response["ResultsByTime"]:
        date = day_data["TimePeriod"]["Start"]
        amount = float(day_data["Total"]["UnblendedCost"]["Amount"])

        daily_costs.append({
            "date": date,
            "cost": round(amount, 4)
        })

    return daily_costs


# =====================================================
# MAIN EXECUTION
# =====================================================
start, end = get_last_2_months_range()
daily_cost = get_daily_org_cost(start, end)
print(daily_cost)

payload = {
    "startDate": start,
    "endDate": end,
    "dailyCosts": daily_cost
}

backend_url = "http://localhost:5000/api/billing/daily"

res = requests.post(backend_url, json=payload)

# print("✔ Date Range:", start, "to", end)
# print("✔ Sent to backend:", res.status_code)
# print(res.json())