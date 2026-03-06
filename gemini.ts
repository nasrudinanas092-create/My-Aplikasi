const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1/models';

// Model default yang dipakai untuk semua fitur AI
const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

// Ambil API key dari environment Vite
// Pastikan di .env: VITE_GEMINI_API_KEY=your_key
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

export function hasGeminiApiKey(): boolean {
  return !!API_KEY;
}

type GeminiTextResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
};

async function callGemini(model: string, body: unknown): Promise<GeminiTextResponse> {
  if (!API_KEY) {
    throw new Error(
      'VITE_GEMINI_API_KEY belum diatur. Tambahkan ke file .env dan restart dev server.'
    );
  }

  const response = await fetch(
    `${GEMINI_API_URL}/${model}:generateContent?key=${API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(
      `Gagal memanggil Gemini API (${response.status}): ${errorText || response.statusText}`
    );
  }

  return (await response.json()) as GeminiTextResponse;
}

export async function generateText(
  prompt: string,
  model = DEFAULT_GEMINI_MODEL
): Promise<string> {
  const data = await callGemini(model, {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
  });

  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    'Tidak ada respon AI'
  );
}

export async function generateFromImage(
  base64Data: string,
  mimeType: string,
  prompt: string,
  model = DEFAULT_GEMINI_MODEL
): Promise<{ text: string; imageData: string | null }> {
  const data = await callGemini(model, {
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    ],
  });

  const text =
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    'Tidak ada respons dari AI.';

  // Saat ini hanya mengembalikan teks; imageData disiapkan untuk masa depan
  return {
    text,
    imageData: null,
  };
}