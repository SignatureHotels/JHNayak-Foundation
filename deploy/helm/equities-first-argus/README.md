# Equities First ARGUS Helm Chart

This chart deploys the ARGUS frontend and backend as separate Kubernetes
deployments behind a shared ingress host.

## What It Deploys

- `frontend` deployment and service
- `backend` deployment and service
- optional backend `ConfigMap`
- optional backend `Secret`
- separate frontend and backend ingress resources

The chart assumes the frontend image is built with `VITE_API_URL=/api`, so the
backend ingress rewrites `/api/...` requests before forwarding them to NestJS.

## Quick Start

```sh
helm upgrade --install equities-first-argus ./deploy/helm/equities-first-argus \
  --namespace equities-first \
  --create-namespace \
  --set ingress.host=argus.example.com \
  --set frontend.image.repository=724134393175.dkr.ecr.ap-south-1.amazonaws.com/equitiesfirst/eq-frontend \
  --set frontend.image.tag=<git-sha> \
  --set backend.image.repository=724134393175.dkr.ecr.ap-south-1.amazonaws.com/equitiesfirst/eq-backend \
  --set backend.image.tag=<git-sha>
```

The GitHub deployment workflows override both image tags with the exact commit
SHA so releases are immutable and directly traceable to a commit.

## Required Backend Configuration

At minimum, the backend needs values for:

- `JWT_SECRET`
- database connection variables
- SMTP settings if email flows are used
- any external API URLs and keys required in your environment

You can provide them either by:

- setting `backend.secretEnv`
- referencing an existing secret with `backend.existingSecretName`
- enabling `backend.externalSecret` to let External Secrets Operator create the secret

Non-secret runtime configuration can be set through:

- `backend.config`
- `backend.existingConfigMapName`

See `values.yaml` and `values-prod.yaml` for the expected structure.

## External Secrets Operator

If your cluster already runs External Secrets Operator, prefer that over
committing or manually passing secret values.

Example:

```yaml
backend:
  externalSecret:
    enabled: true
    refreshInterval: 1h
    secretStoreRef:
      kind: ClusterSecretStore
      name: aws-secretsmanager
    target:
      name: equities-first-argus-backend
      creationPolicy: Owner
      deletionPolicy: Retain
    data:
      - secretKey: JWT_SECRET
        remoteRef:
          key: /equities-first/prod/backend
          property: JWT_SECRET
      - secretKey: DB_PASSWORD
        remoteRef:
          key: /equities-first/prod/backend
          property: DB_PASSWORD
    dataFrom:
      - extract:
          key: /equities-first/prod/backend-shared
```

When `backend.externalSecret.enabled=true`:

- the chart creates an `ExternalSecret`
- the backend deployment reads the synced Kubernetes secret
- `backend.secretEnv` should stay empty
