import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const category = (formData.get('category') as string) || 'general';
    const files = formData.getAll('file') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'Tidak ada file yang diunggah' }, { status: 400 });
    }

    // Sanitize category to prevent directory traversal
    const safeCategory = category.replace(/[^a-zA-Z0-9_-]/g, '');
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', safeCategory);

    // Create target directory if it doesn't exist
    await mkdir(uploadDir, { recursive: true });

    const uploadedUrls: string[] = [];

    for (const file of files) {
      if (!file.name || file.size === 0) continue;

      // Validate size (max 20MB)
      if (file.size > 20 * 1024 * 1024) {
        return NextResponse.json(
          { error: `File ${file.name} melebihi batas ukuran 20MB` },
          { status: 400 }
        );
      }

      // Generate safe filename
      const ext = path.extname(file.name) || (file.type.includes('audio') ? '.mp3' : '.jpg');
      const cleanName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `${Date.now()}_${cleanName}${ext}`;

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const filePath = path.join(uploadDir, filename);
      await writeFile(filePath, buffer);

      const publicUrl = `/uploads/${safeCategory}/${filename}`;
      uploadedUrls.push(publicUrl);
    }

    if (uploadedUrls.length === 0) {
      return NextResponse.json({ error: 'Gagal mengunggah file' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      url: uploadedUrls[0], // primary url for single file upload
      urls: uploadedUrls,   // array of urls for multi upload
    });
  } catch (error: any) {
    console.error('Upload Error:', error);
    return NextResponse.json(
      { error: error.message || 'Terjadi kesalahan saat mengunggah file' },
      { status: 500 }
    );
  }
}
