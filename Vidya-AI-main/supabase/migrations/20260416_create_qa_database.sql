-- Q&A Database for temporary learning
CREATE TABLE IF NOT EXISTS qa_database (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster searches
CREATE INDEX idx_qa_category ON qa_database(category);
CREATE INDEX idx_qa_tags ON qa_database USING GIN(tags);

-- Insert Q&A pairs
INSERT INTO qa_database (category, question, answer, difficulty, tags) VALUES

-- AI & Machine Learning
('AI/ML', 'What is machine learning?', 'Machine learning is a subset of AI where systems learn from data and improve through experience without being explicitly programmed. It uses algorithms to identify patterns and make predictions.', 'beginner', ARRAY['AI', 'ML', 'fundamentals']),
('AI/ML', 'Explain supervised vs unsupervised learning', 'Supervised Learning: Model trained on labeled data with known outputs (e.g., classification, regression). Unsupervised Learning: Model finds patterns in unlabeled data (e.g., clustering, dimensionality reduction).', 'intermediate', ARRAY['ML', 'learning-types']),
('AI/ML', 'What is a neural network?', 'A neural network is a computing system inspired by biological neurons. It consists of layers of interconnected nodes that process information through weighted connections and activation functions to learn complex patterns.', 'intermediate', ARRAY['AI', 'deep-learning', 'neural-networks']),
('AI/ML', 'Explain overfitting', 'Overfitting occurs when a model learns the training data too well, including its noise and imperfections, causing poor performance on new data. Solution: use regularization, cross-validation, or more training data.', 'intermediate', ARRAY['ML', 'model-evaluation']),
('AI/ML', 'What is gradient descent?', 'Gradient descent is an optimization algorithm that minimizes loss by iteratively moving in the direction of steepest descent. It updates model parameters to find the optimal solution during training.', 'intermediate', ARRAY['ML', 'optimization', 'algorithms']),

-- NLP
('NLP', 'What is Natural Language Processing?', 'NLP is a branch of AI that enables computers to understand, interpret, and generate human language meaningfully and contextually. Applications include chatbots, translation, sentiment analysis, and text summarization.', 'beginner', ARRAY['NLP', 'fundamentals']),
('NLP', 'Explain tokenization', 'Tokenization is breaking text into smaller units (tokens) like words, sentences, or subwords. It''s a fundamental preprocessing step in NLP that prepares text for analysis and modeling.', 'intermediate', ARRAY['NLP', 'preprocessing']),
('NLP', 'What is embedding?', 'Embedding converts text (words/sentences) into dense numerical vectors representing semantic meaning. Examples: Word2Vec, GloVe, BERT. They enable algorithms to understand relationships between words.', 'intermediate', ARRAY['NLP', 'representations']),
('NLP', 'Explain attention mechanism', 'Attention allows models to focus on relevant parts of input when processing each element. It weights different parts of the input differently, crucial for transformer models like BERT and GPT.', 'advanced', ARRAY['NLP', 'transformers', 'deep-learning']),
('NLP', 'What is a transformer?', 'A transformer is a neural network architecture using self-attention to process sequential data in parallel. It powers models like BERT, GPT, and T5, enabling efficient processing of large text datasets.', 'advanced', ARRAY['NLP', 'transformers', 'deep-learning']),

-- Java
('Java', 'What is Java?', 'Java is a high-level, object-oriented, platform-independent programming language. It follows "Write Once, Run Anywhere" (WORA) principle using the JVM. Known for reliability, scalability, and security.', 'beginner', ARRAY['Java', 'fundamentals']),
('Java', 'Explain JVM, JRE, and JDK', 'JVM (Java Virtual Machine): Executes Java code. JRE (Java Runtime Environment): Contains JVM + libraries. JDK (Java Development Kit): Contains JRE + development tools (compiler, debugger).', 'intermediate', ARRAY['Java', 'concepts']),
('Java', 'What is the difference between = and ==?', '= is assignment operator. == is comparison operator checking if values are equal. For objects, == compares references (memory addresses), not content. Use .equals() for content comparison.', 'intermediate', ARRAY['Java', 'operators']),
('Java', 'Explain inheritance and polymorphism', 'Inheritance: A class extends another class to inherit properties/methods. Polymorphism: Objects can take multiple forms - method overloading (same method, different params) or overriding (child class modifies parent method).', 'intermediate', ARRAY['Java', 'OOP']),
('Java', 'What is the difference between ArrayList and LinkedList?', 'ArrayList: Dynamic array, fast random access (O(1)), slower insertion/deletion. LinkedList: Doubly-linked list, slower access (O(n)), faster insertion/deletion (O(1)) at known position.', 'advanced', ARRAY['Java', 'data-structures']),

-- React
('React', 'What is React?', 'React is a JavaScript library for building UIs with reusable components. It uses virtual DOM for efficient updates and supports JSX syntax. Created by Facebook, widely used for web and mobile apps.', 'beginner', ARRAY['React', 'fundamentals']),
('React', 'What is JSX?', 'JSX is JavaScript XML that allows writing HTML-like syntax in JavaScript. It''s not valid JavaScript—transpilers like Babel convert it to React.createElement() calls. Mixes markup with logic in components.', 'beginner', ARRAY['React', 'syntax']),
('React', 'Explain state and props', 'State: Internal data of a component, mutable with setState/useState. Props: External parameters passed to a component, immutable. State changes trigger re-renders, props are passed down the component tree.', 'intermediate', ARRAY['React', 'core-concepts']),
('React', 'What is the virtual DOM?', 'Vitural DOM is an in-memory representation of the actual DOM. React compares old and new virtual DOMs (diffing) and only updates changed elements in real DOM. Improves performance by reducing direct DOM manipulation.', 'intermediate', ARRAY['React', 'performance']),
('React', 'Explain useEffect hook', 'useEffect runs side effects after render. Syntax: useEffect(() => { effect }, [dependencies]). Empty deps: runs once. No deps: runs after every render. With deps: runs when dependencies change.', 'intermediate', ARRAY['React', 'hooks']),

-- Web Development
('Web', 'What is REST API?', 'REST (Representational State Transfer) is an architectural style for APIs using HTTP methods (GET, POST, PUT, DELETE). It''s stateless, uses standard URIs for resources, and returns JSON/XML responses. Widely used for web services.', 'intermediate', ARRAY['Web', 'API']),
('Web', 'Explain async/await', 'async/await simplifies handling asynchronous operations. async function returns a Promise. await pauses execution until Promise settles. Cleaner than .then() chains, enables error handling with try/catch.', 'intermediate', ARRAY['Web', 'JavaScript']),
('Web', 'What is CORS?', 'CORS (Cross-Origin Resource Sharing) allows restricted resources from one domain to be accessed from another domain. Adds HTTP headers to enable cross-origin requests. Important for security and API access.', 'intermediate', ARRAY['Web', 'security']),
('Web', 'Difference between let, const, and var', 'var: Function-scoped, hoisted, can be redeclared. let: Block-scoped, not hoisted, cannot be redeclared. const: Block-scoped, cannot be reassigned (immutable reference). Use const by default, let when needed.', 'beginner', ARRAY['JavaScript', 'variables']),

-- Python
('Python', 'What is Python?', 'Python is a high-level, interpreted, dynamically-typed programming language. Known for simplicity, readability, and versatility. Used in web dev, data science, AI/ML, automation, and scripting.', 'beginner', ARRAY['Python', 'fundamentals']),
('Python', 'Explain list comprehension', 'List comprehension is a concise syntax to create lists in Python: [expression for item in iterable if condition]. Example: [x*2 for x in range(5) if x > 2] creates [6, 8]. Faster and more readable than loops.', 'intermediate', ARRAY['Python', 'syntax']),
('Python', 'What is a decorator?', 'A decorator is a function that modifies another function or class without changing its source code. Syntax: @decorator above a function. Used for logging, authentication, timing, and caching.', 'advanced', ARRAY['Python', 'functions']);

-- Grant permissions
GRANT SELECT ON qa_database TO anon, authenticated;
