// lib/api.ts
export type Submission = {
  id: number
  latitude: number
  longitude: number
  pollution_type: string
  image_url: string
  timestamp: string | null
  is_verified: boolean | null
}

const API_BASE = "https://api.apad.world"; // Replace with your actual API base URL

// 1) Get all submissions (your backend uses POST)
export async function fetchAllSubmissions(): Promise<Submission[]> {
  const r = await fetch(`${API_BASE}/api/get_all_submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  })
  if (!r.ok) {
    // backend returns 404 JSON when none found
    const msg = await r.text().catch(() => "")
    throw new Error(`get_all_submissions failed (${r.status}) ${msg}`)
  }
  return r.json()
}

// 2) Update a submission (only what you send changes)
export async function updateSubmission(body: {
  submission_id: number
  is_verified?: boolean | null
  latitude?: number
  longitude?: number
  pollution_type?: string
  timestamp?: string
  user_id?: number
}) {
  const r = await fetch(`${API_BASE}/api/update_submission`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!r.ok) {
    const msg = await r.text().catch(() => "")
    throw new Error(`update_submission failed (${r.status}) ${msg}`)
  }
  return r.json()
}
