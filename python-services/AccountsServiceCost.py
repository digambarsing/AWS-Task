import boto3
import pandas as pd
from collections import defaultdict
import requests

import os
from dotenv import load_dotenv

load_dotenv()
# =========================================================
# FETCH COST BY SERVICE + REGION
# =========================================================
def get_service_region_cost(account_id, start_date, end_date):
    client = boto3.client(
    "organizations",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION", "us-east-1")
)
    # ce = boto3.client(
    #     "ce",
    #       aws_access_key_id=aws_access_key,
    #  aws_secret_access_key=aws_secret_access,
       
    #     region_name="us-east-1"
    # )

    response = ce.get_cost_and_usage(
        TimePeriod={"Start": start_date, "End": end_date},
        Granularity="MONTHLY",
        Metrics=["UnblendedCost"],
        GroupBy=[
            {"Type": "DIMENSION", "Key": "SERVICE"},
            {"Type": "DIMENSION", "Key": "REGION"}
        ],
        Filter={
            "And": [
                {"Dimensions": {"Key": "LINKED_ACCOUNT", "Values": [account_id]}},
                {
                    "Not": {
                        "Dimensions": {
                            "Key": "RECORD_TYPE",
                            "Values": [
                                "Tax", "Bundled Discount", "Distributor Discount", "Credit"
                            ]
                        }
                    }
                }
            ]
        }
    )

    results = []

    for month in response["ResultsByTime"]:
        for g in month["Groups"]:
            results.append({
                "AccountId": account_id,
                "StartDate": month["TimePeriod"]["Start"],
                "EndDate": month["TimePeriod"]["End"],
                "Service": g["Keys"][0],
                "Region": g["Keys"][1],
                "RegionCost": float(g["Metrics"]["UnblendedCost"]["Amount"])
            })

    return results



# =========================================================
# LIST CHILD ACCOUNTS
# =========================================================
def list_child_accounts():
    org = boto3.client(
        "organizations",
       aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    )

    accounts = []
    paginator = org.get_paginator("list_accounts")

    for page in paginator.paginate():
        for acc in page["Accounts"]:
            if acc["Status"] == "ACTIVE":
                accounts.append(acc["Id"])

    return accounts



# =========================================================
# MAIN EXECUTION
# =========================================================
START_DATE = "2026-03-01"
END_DATE = "2026-04-01"

accounts = list_child_accounts()
final_rows = []

for acc in accounts:
    rows = get_service_region_cost(acc, START_DATE, END_DATE)

    # Find total cost for the service (across all regions for that service)
    totals = defaultdict(float)
    for r in rows:
        totals[r["Service"]] += r["RegionCost"]

    for r in rows:
        r["TotalServiceCost"] = round(totals[r["Service"]], 4)

    final_rows.extend(rows)



# =========================================================
# Export to Excel
# =========================================================
# df = pd.DataFrame(final_rows)
# df.to_excel("aws_cost.xlsx", index=False)



# =========================================================
# SEND RAW ROWS TO BACKEND (URL unchanged)
# =========================================================
payload = {
    "month": START_DATE[:7],
    "startDate": START_DATE,
    "endDate": END_DATE,
    "rows": final_rows     # <-- EXACT TABLE FORMAT YOU WANT
}

backend_url = "http://localhost:5000/api/account/billing/services"  # <-- Kept SAME as you provided

response = requests.post(backend_url, json=payload)

print("✔ Data sent to backend:", response.status_code)
try:
    print(response.json())
except:
    print(response.text)