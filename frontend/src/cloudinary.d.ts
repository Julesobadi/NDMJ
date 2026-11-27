export {}

declare global {
  interface Window {
    cloudinary?: {
      createUploadWidget: (
        options: {
          cloudName: string
          uploadPreset: string
          sources: string[]
          multiple: boolean
          resourceType: string
          clientAllowedFormats: string[]
          maxImageFileSize: number
        },
        callback: (
          error: unknown,
          result?: {
            event: string
            info?: {
              secure_url?: string
              public_id?: string
            }
          },
        ) => void,
      ) => {
        open: () => void
        destroy: () => void
      }
    }
  }
}