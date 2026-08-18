const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const AI_PROMPTS = {
  summarize: (content) => `
You are a professional note summarizer. Summarize the following note content into clear, concise bullet points.

Format: Return ONLY a JSON object with key "summary" containing an array of bullet point strings.

Note content:
${content}
`,

  generateTitle: (content) => `
Generate a concise, descriptive title (max 60 chars) for this note content.

Format: Return ONLY a JSON object with key "title" containing the title string.

Note content:
${content.slice(0, 2000)}
`,

  generateTags: (content, existingTags = []) => `
Generate 3-7 relevant tags for this note.

Tags should be lowercase, single words or short phrases.

Format: Return ONLY a JSON object with key "tags" containing an array of tag strings.

Existing tags (don't duplicate):
${existingTags.join(', ')}

Note content:
${content.slice(0, 2000)}
`,

  extractActionItems: (content) => `
Extract all action items, tasks, or to-dos from this note content.

Format: Return ONLY a JSON object with key "actionItems" containing an array of task strings.

If no action items are found, return an empty array.

Note content:
${content}
`,

  toLinkedIn: (content) => `
Transform this note content into a professional LinkedIn post.

Make it engaging, use emojis sparingly, add a call-to-action, and keep it under 1300 characters.

Format: Return ONLY a JSON object with key "post" containing the LinkedIn post string.

Note content:
${content}
`,

  improveWriting: (content) => `
Improve the clarity, grammar, and flow of this text while preserving the author's voice and meaning.

Format: Return ONLY a JSON object with key "improvedContent" containing the improved text.

Text:
${content}
`,

  explainSimply: (content) => `
Explain the key concepts in this note in simple, easy-to-understand terms (ELI5 style).

Format: Return ONLY a JSON object with key "explanation" containing the simplified explanation string.

Note content:
${content}
`,

  generateFlashcards: (content) => `
Create educational flashcards (Q&A pairs) from this note content.

Generate 3-8 flashcards.

Format: Return ONLY a JSON object with key "flashcards" containing an array of objects with "question" and "answer" fields.

Note content:
${content}
`,

  chatWithNote: (content, userQuestion) => `
You are a helpful assistant with access to the following note.

Answer the user's question based on the note content.

If the answer is not in the note, say so clearly.

Note content:
${content}

User question:
${userQuestion}
`
};


// General AI call
const callAI = async (prompt, isChat = false) => {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',

    messages: [
      {
        role: 'system',
        content: isChat
          ? 'You are a helpful assistant answering questions about note content.'
          : 'You are a helpful AI assistant. Always respond with valid JSON only, no markdown code blocks, and no explanations outside JSON.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],

    temperature: isChat ? 0.5 : 0.7,

    max_tokens: isChat ? 500 : 1000
  });

  const text = response.choices[0].message.content.trim();

  return text;
};


// Safely parse JSON response
const parseJSON = (text) => {
  try {
    const cleaned = text
      .replace(/```json\n?/gi, '')
      .replace(/\n?```/g, '')
      .trim();

    return JSON.parse(cleaned);
  } catch (error) {
    console.error('Failed to parse AI JSON:', error);
    console.error('AI response:', text);

    return {
      raw: text
    };
  }
};


const aiService = {

  async summarize(content) {
    const result = await callAI(
      AI_PROMPTS.summarize(content)
    );

    return parseJSON(result);
  },


  async generateTitle(content) {
    const result = await callAI(
      AI_PROMPTS.generateTitle(content)
    );

    return parseJSON(result);
  },


  async generateTags(content, existingTags = []) {
    const result = await callAI(
      AI_PROMPTS.generateTags(content, existingTags)
    );

    return parseJSON(result);
  },


  async extractActionItems(content) {
    const result = await callAI(
      AI_PROMPTS.extractActionItems(content)
    );

    return parseJSON(result);
  },


  async toLinkedIn(content) {
    const result = await callAI(
      AI_PROMPTS.toLinkedIn(content)
    );

    return parseJSON(result);
  },


  async improveWriting(content) {
    const result = await callAI(
      AI_PROMPTS.improveWriting(content)
    );

    return parseJSON(result);
  },


  async explainSimply(content) {
    const result = await callAI(
      AI_PROMPTS.explainSimply(content)
    );

    return parseJSON(result);
  },


  async generateFlashcards(content) {
    const result = await callAI(
      AI_PROMPTS.generateFlashcards(content)
    );

    return parseJSON(result);
  },


  async chatWithNote(content, question) {
    const prompt = AI_PROMPTS.chatWithNote(
      content,
      question
    );

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',

      messages: [
        {
          role: 'system',
          content:
            'You are a helpful assistant answering questions about note content. Be concise and accurate.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],

      temperature: 0.5,

      max_tokens: 500
    });

    return {
      answer: response.choices[0].message.content.trim()
    };
  }

};


module.exports = aiService;