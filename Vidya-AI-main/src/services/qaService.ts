import { supabase } from '../lib/supabase';

export interface QAMatch {
  id: string;
  question: string;
  answer: string;
  category: string;
  difficulty: string;
  relevanceScore: number;
}

/**
 * Simple string similarity function (Levenshtein distance)
 */
function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();
  
  const len1 = s1.length;
  const len2 = s2.length;
  
  if (len1 === 0) return len2 === 0 ? 1 : 0;
  if (len2 === 0) return 0;
  
  const matrix: number[][] = Array(len1 + 1)
    .fill(null)
    .map(() => Array(len2 + 1).fill(0));
  
  for (let i = 0; i <= len1; i++) matrix[i][0] = i;
  for (let j = 0; j <= len2; j++) matrix[0][j] = j;
  
  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  
  const maxDist = Math.max(len1, len2);
  return 1 - matrix[len1][len2] / maxDist;
}

/**
 * Find best matching Q&A from database
 */
export async function findMatchingQA(userQuestion: string): Promise<QAMatch | null> {
  try {
    const { data, error } = await supabase
      .from('qa_database')
      .select('id, question, answer, category, difficulty');
    
    if (error) throw error;
    if (!data || data.length === 0) return null;
    
    // Calculate similarity scores
    const scored = data.map(qa => ({
      ...qa,
      relevanceScore: calculateSimilarity(userQuestion, qa.question),
    }));
    
    // Also check keywords in tags
    const withTagScores = scored.map(qa => {
      const keywords = userQuestion.toLowerCase().split(/\s+/);
      const tagMatches = keywords.filter(kw => 
        qa.question.toLowerCase().includes(kw) ||
        qa.answer.toLowerCase().includes(kw)
      ).length;
      
      const tagScore = (tagMatches / Math.max(keywords.length, 1)) * 0.5;
      
      return {
        ...qa,
        relevanceScore: qa.relevanceScore * 0.7 + tagScore * 0.3,
      };
    });
    
    // Get top match
    const bestMatch = withTagScores.reduce((best, current) =>
      current.relevanceScore > best.relevanceScore ? current : best
    );
    
    // Only return if similarity is reasonable (> 0.3)
    if (bestMatch.relevanceScore > 0.3) {
      return bestMatch;
    }
    
    return null;
  } catch (error) {
    console.error('Error finding matching Q&A:', error);
    return null;
  }
}

/**
 * Search Q&As by keywords
 */
export async function searchQAs(searchTerm: string): Promise<QAMatch[]> {
  try {
    const { data, error } = await supabase
      .from('qa_database')
      .select('id, question, answer, category, difficulty');
    
    if (error) throw error;
    if (!data) return [];
    
    const term = searchTerm.toLowerCase();
    
    return data
      .filter(qa =>
        qa.question.toLowerCase().includes(term) ||
        qa.answer.toLowerCase().includes(term)
      )
      .map(qa => ({
        ...qa,
        relevanceScore: calculateSimilarity(searchTerm, qa.question),
      }))
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 5);
  } catch (error) {
    console.error('Error searching Q&As:', error);
    return [];
  }
}
