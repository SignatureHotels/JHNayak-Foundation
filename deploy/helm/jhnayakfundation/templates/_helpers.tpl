{{- define "jhnayakfundation.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "jhnayakfundation.fullname" -}}
{{- if .Values.fullnameOverride -}}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" -}}
{{- else -}}
{{- printf "%s-%s" .Release.Name (include "jhnayakfundation.name" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "jhnayakfundation.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" -}}
{{- end -}}

{{- define "jhnayakfundation.labels" -}}
helm.sh/chart: {{ include "jhnayakfundation.chart" . }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{ include "jhnayakfundation.selectorLabels" . }}
{{- end -}}

{{- define "jhnayakfundation.selectorLabels" -}}
app.kubernetes.io/name: {{ include "jhnayakfundation.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}

{{- define "jhnayakfundation.frontendFullname" -}}
{{- printf "%s-frontend" (include "jhnayakfundation.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "jhnayakfundation.backendFullname" -}}
{{- printf "%s-backend" (include "jhnayakfundation.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "jhnayakfundation.backendSecretName" -}}
{{- if .Values.backend.existingSecretName -}}
{{- .Values.backend.existingSecretName -}}
{{- else if and .Values.backend.externalSecret.enabled .Values.backend.externalSecret.target.name -}}
{{- .Values.backend.externalSecret.target.name -}}
{{- else -}}
{{- include "jhnayakfundation.backendFullname" . -}}
{{- end -}}
{{- end -}}

{{- define "jhnayakfundation.backendSecretStoreName" -}}
{{- if .Values.backend.externalSecret.secretStoreRef.name -}}
{{- .Values.backend.externalSecret.secretStoreRef.name -}}
{{- else -}}
{{- printf "%s-store" (include "jhnayakfundation.backendFullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "jhnayakfundation.issuerName" -}}
{{- if .Values.certManager.issuer.name -}}
{{- .Values.certManager.issuer.name -}}
{{- else -}}
{{- printf "%s-letsencrypt" (include "jhnayakfundation.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "jhnayakfundation.issuerPrivateKeySecretName" -}}
{{- if .Values.certManager.issuer.privateKeySecretName -}}
{{- .Values.certManager.issuer.privateKeySecretName -}}
{{- else -}}
{{- printf "%s-account-key" (include "jhnayakfundation.issuerName" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "jhnayakfundation.certificateName" -}}
{{- if .Values.certManager.certificate.name -}}
{{- .Values.certManager.certificate.name -}}
{{- else -}}
{{- printf "%s-tls" (include "jhnayakfundation.fullname" .) | trunc 63 | trimSuffix "-" -}}
{{- end -}}
{{- end -}}

{{- define "jhnayakfundation.tlsSecretName" -}}
{{- if .Values.certManager.certificate.secretName -}}
{{- .Values.certManager.certificate.secretName -}}
{{- else -}}
{{- include "jhnayakfundation.certificateName" . -}}
{{- end -}}
{{- end -}}

{{- define "jhnayakfundation.frontendSelectorLabels" -}}
{{ include "jhnayakfundation.selectorLabels" . }}
app.kubernetes.io/component: frontend
{{- end -}}

{{- define "jhnayakfundation.backendSelectorLabels" -}}
{{ include "jhnayakfundation.selectorLabels" . }}
app.kubernetes.io/component: backend
{{- end -}}
