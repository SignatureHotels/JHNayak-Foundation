{{- define "equities-first-argus.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "equities-first-argus.fullname" -}}
{{- if .Values.fullnameOverride -}}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" -}}
{{- else -}}
{{- printf "%s-%s" .Release.Name (include "equities-first-argus.name" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "equities-first-argus.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" -}}
{{- end -}}

{{- define "equities-first-argus.labels" -}}
helm.sh/chart: {{ include "equities-first-argus.chart" . }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{ include "equities-first-argus.selectorLabels" . }}
{{- end -}}

{{- define "equities-first-argus.selectorLabels" -}}
app.kubernetes.io/name: {{ include "equities-first-argus.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}

{{- define "equities-first-argus.frontendFullname" -}}
{{- printf "%s-frontend" (include "equities-first-argus.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "equities-first-argus.backendFullname" -}}
{{- printf "%s-backend" (include "equities-first-argus.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "equities-first-argus.backendSecretName" -}}
{{- if .Values.backend.existingSecretName -}}
{{- .Values.backend.existingSecretName -}}
{{- else if and .Values.backend.externalSecret.enabled .Values.backend.externalSecret.target.name -}}
{{- .Values.backend.externalSecret.target.name -}}
{{- else -}}
{{- include "equities-first-argus.backendFullname" . -}}
{{- end -}}
{{- end -}}

{{- define "equities-first-argus.backendSecretStoreName" -}}
{{- if .Values.backend.externalSecret.secretStoreRef.name -}}
{{- .Values.backend.externalSecret.secretStoreRef.name -}}
{{- else -}}
{{- printf "%s-store" (include "equities-first-argus.backendFullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "equities-first-argus.issuerName" -}}
{{- if .Values.certManager.issuer.name -}}
{{- .Values.certManager.issuer.name -}}
{{- else -}}
{{- printf "%s-letsencrypt" (include "equities-first-argus.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "equities-first-argus.issuerPrivateKeySecretName" -}}
{{- if .Values.certManager.issuer.privateKeySecretName -}}
{{- .Values.certManager.issuer.privateKeySecretName -}}
{{- else -}}
{{- printf "%s-account-key" (include "equities-first-argus.issuerName" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "equities-first-argus.certificateName" -}}
{{- if .Values.certManager.certificate.name -}}
{{- .Values.certManager.certificate.name -}}
{{- else -}}
{{- printf "%s-tls" (include "equities-first-argus.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "equities-first-argus.tlsSecretName" -}}
{{- if .Values.certManager.certificate.secretName -}}
{{- .Values.certManager.certificate.secretName -}}
{{- else -}}
{{- include "equities-first-argus.certificateName" . -}}
{{- end -}}
{{- end -}}

{{- define "equities-first-argus.frontendSelectorLabels" -}}
{{ include "equities-first-argus.selectorLabels" . }}
app.kubernetes.io/component: frontend
{{- end -}}

{{- define "equities-first-argus.backendSelectorLabels" -}}
{{ include "equities-first-argus.selectorLabels" . }}
app.kubernetes.io/component: backend
{{- end -}}
