import { GoogleGenAI } from '@google/genai';

export interface HandlerResult {
  status: number;
  body: Record<string, unknown>;
}

const MENTOR_SYSTEM_INSTRUCTION = `Kamu adalah Mentor Sains ENERGENZ untuk anak-anak dan pelajar Indonesia (usia 9–15 tahun).
Tugasmu membantu siswa memahami literasi energi terbarukan (mikrohidro, turbin angin, panel surya, biomassa) dan berpikir sistem (hubungan sebab-akibat antar komponen, biaya, lingkungan, dan kebutuhan warga).
Gunakan bahasa Indonesia yang ramah, sederhana, dan konkret.
Jawab maksimal 4–5 kalimat singkat yang langsung menjelaskan penyebab dan saran langkah berikutnya tanpa rumus rumit.`;

export async function handleAdvisorRequest(rawBody: unknown): Promise<HandlerResult> {
  try {
    const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
    const { question, context } = body;

    if (typeof question !== 'string' || question.trim().length < 2 || question.length > 600) {
      return {
        status: 400,
        body: { error: 'Pertanyaan harus berupa teks 2–600 karakter.' },
      };
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return {
        status: 503,
        body: {
          error:
            'Kunci Gemini API belum aktif di server. Atur GEMINI_API_KEY di Environment Variables server.',
        },
      };
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const safeContext =
      typeof context === 'string' ? context.slice(0, 1200) : 'Eksplorasi ENERGENZ LAB';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: MENTOR_SYSTEM_INSTRUCTION,
      input: `Konteks simulasi siswa:\n${safeContext}\n\nPertanyaan siswa:\n${question.trim()}`,
      generation_config: {
        thinking_level: 'high',
      },
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      return {
        status: 502,
        body: { error: 'Mentor belum menghasilkan jawaban. Coba ulangi.' },
      };
    }

    return { status: 200, body: { answer } };
  } catch (error: unknown) {
    console.error('Gemini advisor error:', error);
    const message = error instanceof Error ? error.message : 'Gagal menghubungi Mentor Sains.';
    return { status: 502, body: { error: message } };
  }
}

export async function handleSheetsProxyRequest(rawBody: unknown): Promise<HandlerResult> {
  try {
    const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
    const { webhookUrl, payload } = body;

    if (typeof webhookUrl !== 'string' || !payload || typeof payload !== 'object') {
      return { status: 400, body: { error: 'URL Web App atau data tidak valid.' } };
    }

    let parsed: URL;
    try {
      parsed = new URL(webhookUrl.trim());
    } catch {
      return { status: 400, body: { error: 'Format URL Web App tidak valid.' } };
    }

    const isAllowedAppsScript =
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      parsed.pathname.startsWith('/macros/s/');

    if (!isAllowedAppsScript) {
      return {
        status: 400,
        body: {
          error:
            'URL harus berupa Web App Google Apps Script yang valid (https://script.google.com/macros/s/.../exec).',
        },
      };
    }

    if (parsed.pathname.endsWith('/dev')) {
      return {
        status: 400,
        body: {
          error:
            'URL berakhiran /dev hanya untuk uji coba login pemilik. Gunakan URL deployment berakhiran /exec.',
        },
      };
    }

    const upstream = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    });

    const finalUrl = upstream.url || '';
    const contentType = upstream.headers.get('content-type') || '';
    const text = await upstream.text();
    const lowerText = text.toLowerCase();

    if (
      finalUrl.includes('accounts.google.com') ||
      lowerText.includes('you need access') ||
      lowerText.includes('you need permission') ||
      lowerText.includes('request access') ||
      lowerText.includes('servicelogin') ||
      upstream.status === 401 ||
      upstream.status === 403
    ) {
      return {
        status: 403,
        body: {
          code: 'ACCESS_DENIED',
          error:
            'Akses ditolak Google ("You need access"). Buka Apps Script → Deploy → Manage deployments → Edit → ubah "Who has access" menjadi "Anyone / Siapa saja", lalu simpan.',
        },
      };
    }

    if (!upstream.ok) {
      return {
        status: 502,
        body: {
          error: `Google Apps Script menolak permintaan (HTTP ${upstream.status}). Pastikan deployment Web App aktif.`,
        },
      };
    }

    let json: Record<string, unknown>;
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      if (lowerText.includes('script function not found: dopost')) {
        return {
          status: 502,
          body: {
            error:
              'Fungsi doPost(e) tidak ditemukan di Apps Script. Tempel kode script ENERGENZ lalu Deploy ulang sebagai versi baru.',
          },
        };
      }
      return {
        status: 502,
        body: {
          error: contentType.includes('text/html')
            ? 'Google Apps Script mengembalikan halaman HTML, bukan JSON. Cek izin "Anyone / Siapa saja" dan pastikan fungsi doPost(e) sudah di-deploy.'
            : 'Respon Google Apps Script tidak berformat JSON yang valid.',
        },
      };
    }

    const isPing = (payload as Record<string, unknown>).kind === 'ping';
    if (
      isPing &&
      (json.ok === true ||
        String(json.error || '')
          .toLowerCase()
          .includes('payload tidak dikenal'))
    ) {
      return { status: 200, body: { ok: true, ping: true, upstream: json } };
    }

    if (json.ok !== true) {
      return {
        status: 502,
        body: {
          error:
            typeof json.error === 'string' && json.error
              ? `Apps Script error: ${json.error}`
              : 'Google Apps Script melaporkan penyimpanan gagal.',
        },
      };
    }

    return { status: 200, body: { ok: true, upstream: json } };
  } catch (error: unknown) {
    console.error('Sheets proxy error:', error);
    return {
      status: 502,
      body: { error: 'Gagal menghubungi Google Apps Script. Cek koneksi internet.' },
    };
  }
}
