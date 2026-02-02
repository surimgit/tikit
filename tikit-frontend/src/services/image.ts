import { apiFetch } from "@/utils/http";
import type { ImageUploadResponse } from "@/types/image";


// 이미지 업로드
export const uploadImage = (accessToken: string, file: FormData) =>
	apiFetch<ImageUploadResponse>("/api/v1/images/upload", {
		method: "POST",
		accessToken,
		body: file,
		headers: {
			"Content-Type": "multipart/form-data",
		},
	});
