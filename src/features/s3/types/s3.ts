
export interface PresignUploadRequest {
  fileName: string
  mimeType: string
}

export interface PresignUploadResponse {
  uploadUrl: string
  key: string
  publicUrl: string
}
