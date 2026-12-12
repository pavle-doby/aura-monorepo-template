// Browser side of Cloudflare R2. The API hands out presigned URLs (see `apps/api/src/adapters/r2.ts`);
// the browser only PUTs files to them (and reads public files back), so no credentials or SDK
// live here.
export const r2Adapter = {
  /** Uploads a file to a presigned R2 PUT URL while reporting progress (0–100). */
  upload: (
    url: string,
    file: File,
    contentType: string,
    onProgress: (percent: number) => void
  ): Promise<void> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", url);
      xhr.setRequestHeader("Content-Type", contentType);
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error("R2 upload failed"));
        }
      };
      xhr.onerror = () => reject(new Error("R2 upload failed"));
      xhr.send(file);
    });
  },
  /** Reads a public R2 file back, e.g. to re-crop an uploaded image. Needs the bucket's CORS
   * to allow GET from the web origin. no-store skips a copy an <img> cached without CORS. */
  download: async (url: string): Promise<Blob> => {
    const response = await fetch(url, { mode: "cors", cache: "no-store" });
    if (!response.ok) {
      throw new Error("R2 download failed");
    }
    return response.blob();
  },
};
