

import boto3
import requests
from botocore.exceptions import ClientError
import os
from dotenv import load_dotenv

# ==========================================================
# AWS CREDENTIALS


# ==========================================================
# AWS CLIENTS
# ==========================================================
aws_access_key = os.getenv("AWS_ACCESS_KEY_ID")
aws_secret_access = os.getenv("AWS_SECRET_ACCESS_KEY")
aws_region = os.getenv("AWS_REGION", "us-east-1")

org = boto3.client(
    "organizations",
    aws_access_key_id=aws_access_key,
    aws_secret_access_key=aws_secret_access,
    region_name=aws_region
)

ce = boto3.client(
    "ce",
    aws_access_key_id=aws_access_key,
    aws_secret_access_key=aws_secret_access,
    region_name="us-east-1"
)

# ==========================================================
# CONFIG
# ==========================================================
START_DATE = "2026-03-01"
END_DATE   = "2026-04-01"

PREV_START = "2026-02-01"
PREV_END   = "2026-03-01"

BACKEND_URL = "http://localhost:5000/api/store-report"

REPORT_MONTH = "March 2026"

# ==========================================================
# COMMON FILTER
# ==========================================================
def build_filter(account_id):
    return {
        "And": [
            {
                "Dimensions": {
                    "Key": "LINKED_ACCOUNT",
                    "Values": [account_id]
                }
            },
            {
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
        ]
    }

# ==========================================================
# GET ALL ACTIVE ACCOUNTS
# ==========================================================
def get_all_accounts():
    accounts = []

    try:
        paginator = org.get_paginator("list_accounts")

        for page in paginator.paginate():
            for acc in page["Accounts"]:
                if acc["Status"] == "ACTIVE":
                    accounts.append({
                        "accountId": acc["Id"],
                        "clientName": acc["Name"],
                        "email": acc["Email"],
                        "status": acc["Status"]
                    })

    except Exception as e:
        print("Account Fetch Error:", e)

    return accounts


# ==========================================================
# TOTAL COST
# ==========================================================
def get_total_cost(account_id, start_date, end_date):
    try:
        res = ce.get_cost_and_usage(
            TimePeriod={
                "Start": start_date,
                "End": end_date
            },
            Granularity="MONTHLY",
            Metrics=["UnblendedCost"],
            Filter=build_filter(account_id)
        )

        amount = res["ResultsByTime"][0]["Total"]["UnblendedCost"]["Amount"]

        return round(float(amount), 2)

    except Exception as e:
        print("Total Error:", account_id, e)
        return 0


# ==========================================================
# SERVICE COST
# ==========================================================
def get_service_cost(account_id):
    try:
        res = ce.get_cost_and_usage(
            TimePeriod={
                "Start": START_DATE,
                "End": END_DATE
            },
            Granularity="MONTHLY",
            Metrics=["UnblendedCost"],
            GroupBy=[
                {
                    "Type": "DIMENSION",
                    "Key": "SERVICE"
                }
            ],
            Filter=build_filter(account_id)
        )

        groups = res["ResultsByTime"][0]["Groups"]

        services = []

        for row in groups:
            cost = round(
                float(row["Metrics"]["UnblendedCost"]["Amount"]),
                2
            )

            if cost > 0:
                services.append({
                    "name": row["Keys"][0],
                    "cost": cost
                })

        return services

    except Exception as e:
        print("Service Error:", account_id, e)
        return []


# ==========================================================
# DAILY COST
# ==========================================================
def get_daily_cost(account_id):
    try:
        res = ce.get_cost_and_usage(
            TimePeriod={
                "Start": START_DATE,
                "End": END_DATE
            },
            Granularity="DAILY",
            Metrics=["UnblendedCost"],
            Filter=build_filter(account_id)
        )

        rows = res["ResultsByTime"]

        daily = []

        for row in rows:
            amt = float(
                row["Total"]["UnblendedCost"]["Amount"]
            )

            daily.append(round(amt, 2))

        return daily

    except Exception as e:
        print("Daily Error:", account_id, e)
        return []


# ==========================================================
# SEND TO BACKEND
# ==========================================================
def send_to_backend(payload):
    try:
        response = requests.post(
            BACKEND_URL,
            json=payload,
            timeout=20
        )

        print("Backend:", response.status_code)

    except Exception as e:
        print("Backend Error:", e)


# ==========================================================
# MAIN
# ==========================================================
def main():
    accounts = get_all_accounts()

    print("================================")
    print("Total Accounts:", len(accounts))
    print("================================")

    for acc in accounts:

        account_id = acc["accountId"]

        print("Fetching:", acc["clientName"])

        total = get_total_cost(
            account_id,
            START_DATE,
            END_DATE
        )

        previous_total = get_total_cost(
            account_id,
            PREV_START,
            PREV_END
        )

        services = get_service_cost(account_id)

        daily = get_daily_cost(account_id)

        payload = {
            "clientName": acc["clientName"],
            "contactPerson": "N/A",
            "email": acc["email"],
            "accountId": account_id,
            "status": acc["status"],
            "budgetEnabled": "No",
            "month": REPORT_MONTH,
            "total": total,
            "previousTotal": previous_total,
            "services": services,
            "dailyCosts": daily
        }

        send_to_backend(payload)

        print("Saved:", acc["clientName"])
        print("--------------------------------")


# ==========================================================
# RUN
# ==========================================================
if __name__ == "__main__":
    main()
