import boto3
import requests
import os
from dotenv import load_dotenv

load_dotenv()

def get_org_accounts():
    client = boto3.client(
    "organizations",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION", "us-east-1")
)

#     client = boto3.client(
#       'organizations',
#         aws_access_key_id=aws_access_key,
#      aws_secret_access_key=aws_secret_access,
    
# )
    accounts = []
    paginator = client.get_paginator("list_accounts")

    for page in paginator.paginate():
        accounts.extend(page["Accounts"])

    return accounts


def build_payload():
    accounts = get_org_accounts()

    payload = []

    for acc in accounts:
        payload.append({
            "accountId": acc["Id"],
            "accountName": acc["Name"],
            "email": acc["Email"],
            "status": acc["Status"],
            "joinedMethod": acc["JoinedMethod"],
            "joinedTimestamp": acc["JoinedTimestamp"].isoformat()  # Convert datetime → string
        })

    return payload


def send_to_backend():
    url = "http://localhost:5000/api/accountsinfo"   
    payload = build_payload()

    response = requests.post(url, json=payload)

    print("Status:", response.status_code)
    print("Response:", response.text)


if __name__ == "__main__":
    send_to_backend()