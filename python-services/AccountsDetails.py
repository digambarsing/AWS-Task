import boto3
import requests
import os
from dotenv import load_dotenv

load_dotenv()

BACKEND_URL = "http://localhost:5000/api/accounts/save-account"

client = boto3.client(
    "organizations",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION", "us-east-1")
)

def send_to_backend(account_id, account_name, status):
    payload = {
        "accountId": account_id,
        "accountName": account_name,
        "status": status
    }

    r = requests.post(BACKEND_URL, json=payload)
    print("Saved:", r.json())

def extract_accounts():
    paginator = client.get_paginator('list_accounts')

    for page in paginator.paginate():
        for acc in page.get("Accounts", []):
            account_id = acc.get("Id")
            account_name = acc.get("Name")
            status = acc.get("Status")

            print(f"Sending {account_id} -> backend")
            send_to_backend(account_id, account_name, status)


extract_accounts()