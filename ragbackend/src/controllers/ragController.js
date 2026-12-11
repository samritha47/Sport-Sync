import pdf from 'pdf-parse';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Document from '../models/Document.js';
import { splitIntoChunks, retrieveRelevant } from '../services/retrieval.js';

export async function uploadDocument(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please upload a PDF file' });
    if (req.file.mimetype !== 'application/pdf' && !req.file.originalname.toLowerCase().endsWith('.pdf')) return res.status(400).json({ message: 'Only PDF files are supported' });
    const parsed = await pdf(req.file.buffer);
    if (!parsed.text.trim()) return res.status(400).json({ message: 'No readable text was found in this PDF. Scanned PDFs need OCR, which is not included.' });
    const parts = splitIntoChunks(parsed.text);
    const chunks = parts.map((text, index) => ({ text, page: Math.max(1, Math.floor(index * 900 / 2500) + 1) }));
    const doc = await Document.create({ filename: req.file.originalname, chunks });
    res.status(201).json({ documentId: doc._id, filename: doc.filename, chunks: chunks.length, pages: parsed.numpages });
  } catch (error) { next(error); }
}

export async function chat(req, res, next) {
  try {
    const question = String(req.body.question || '').trim();
    if (!question) return res.status(400).json({ message: 'Enter a question' });
    const filter = req.body.documentId ? { _id: req.body.documentId } : {};
    const docs = await Document.find(filter).sort({ createdAt: -1 }).limit(req.body.documentId ? 1 : 5);
    const allChunks = docs.flatMap(doc => doc.chunks.map(chunk => ({ text: chunk.text, page: chunk.page, filename: doc.filename })));
    if (!allChunks.length) return res.status(404).json({ message: 'Upload a text-based PDF before asking document questions.' });
    const relevant = retrieveRelevant(allChunks, question, 5);
    const context = (relevant.length ? relevant : allChunks.slice(0,3)).map((c,i)=>`[${i+1}] ${c.filename}, page ${c.page}: ${c.text}`).join('\n\n');
    if (!process.env.GEMINI_API_KEY) return res.json({ answer: `Gemini is not configured yet. Here are the most relevant passages I retrieved:\n\n${context}`, sources: relevant.map(c=>({filename:c.filename,page:c.page})) });
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' });
    const result = await model.generateContent(`You are SportSync's document assistant. Answer using only the supplied context. If the answer is not in the context, say that the uploaded document does not contain enough information. Do not invent facts. Cite source numbers like [1].\n\nCONTEXT:\n${context}\n\nQUESTION: ${question}`);
    res.json({ answer: result.response.text(), sources: relevant.map(c=>({filename:c.filename,page:c.page})) });
  } catch (error) { next(error); }
}
