import { defineBackend } from '@aws-amplify/backend';
import { auth } from './auth/resource';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';

const backend = defineBackend({
  auth
});

// 1. Grant your Cognito users IAM permission to use your Location resources
// This allows the Android app to query the tracker directly in the future if needed.
const geoPolicy = new PolicyStatement({
  actions: [
    "geo:BatchUpdateDevicePosition",
    "geo:BatchEvaluateGeofences"
  ],
  resources: [
    "arn:aws:geo:ap-southeast-1:799029546806:tracker/MetroMartTracker"
  ]
});

// Attach the policy to logged-in users
backend.auth.resources.authenticatedUserIamRole.addToPrincipalPolicy(geoPolicy);

// NOTE: If you set `allowGuestAccess: true` in your auth/resource.ts, uncomment the line below:
// backend.auth.resources.unauthenticatedUserIamRole.addToPrincipalPolicy(geoPolicy);

// 2. Inject the minimal Geo block into amplify_outputs.json
// This satisfies the Android AWSLocationGeoPlugin so it initializes successfully.
backend.addOutput({
  geo: {
    aws_region: "ap-southeast-1" // IMPORTANT: Replace with your actual AWS region
  }
});
