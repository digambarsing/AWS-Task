import boto3
import requests
import json
import os
from dotenv import load_dotenv
client = boto3.client(
    "organizations",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION", "us-east-1")
)

start = "2026-02-01"
end = "2026-03-01"

def get_org_service_costs(start_date, end_date):

    response = client.get_cost_and_usage(
        TimePeriod={
            'Start': start_date,
            'End': end_date
        },
        Granularity='MONTHLY',
        Metrics=['UnblendedCost'],
        GroupBy=[
            {"Type": "DIMENSION", "Key": "SERVICE"}
        ],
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

    services = []
    for group in response['ResultsByTime'][0]['Groups']:
        service_name = group["Keys"][0]
        cost = float(group["Metrics"]["UnblendedCost"]["Amount"])
        if cost > 0:
            services.append({
                "serviceName": service_name,
                "cost": round(cost, 4)
            })

    return services


# =====================================================
# SEND THIS DATA TO BACKEND API
# =====================================================
services = get_org_service_costs(start, end)

payload = {
    "month": start[:7],         # "2026-03"
    "startDate": start,
    "endDate": end,
    "serviceCosts": services
}

backend_url = "http://localhost:5000/api/billing/org"   # <-- change to your backend

res = requests.post(backend_url, json=payload)

print("✔ Data sent to backend:", res.status_code)
print(res.json())