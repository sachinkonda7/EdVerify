# from flask import Flask, request, jsonify, send_from_directory
# from flask_cors import CORS
# import sqlite3
# import hashlib
# import json
# import os
# import re
# import uuid
# from datetime import datetime, timedelta
# import logging
# from werkzeug.utils import secure_filename
# from werkzeug.security import generate_password_hash, check_password_hash
# from dotenv import load_dotenv
# from typing import List, Dict, Optional
# import traceback
# from google import genai
# from google.genai import types
# from pydantic import BaseModel, Field

# load_dotenv()
# # Optional imports - graceful fallback if not available
# try:
#     import easyocr
#     OCR_AVAILABLE = True
# except ImportError:
#     OCR_AVAILABLE = False
#     print("Warning: EasyOCR not available. OCR functionality will be disabled.")

# try:
#     import spacy
#     nlp = spacy.load("en_core_web_sm")
#     NLP_AVAILABLE = True
# except (ImportError, OSError):
#     NLP_AVAILABLE = False
#     print("Warning: spaCy not available. NLP functionality will be limited.")



# from serpapi import GoogleSearch

# SERPAPI_AVAILABLE = True
# print("INFO:__main__:Successfully imported serpapi. Web search is available.")

# try:
#     import fitz  # PyMuPDF
#     PDF_AVAILABLE = True
# except ImportError:
#     PDF_AVAILABLE = False
#     print("Warning: PyMuPDF not available. PDF processing will be disabled.")

# # --- Configuration & Initialization ---p
# logging.basicConfig(level=logging.INFO)
# logger = logging.getLogger(__name__)

# load_dotenv()

# app = Flask(__name__)
# CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}})

# # --- File Upload Configuration ---
# app.config['UPLOAD_FOLDER'] = 'uploads'
# app.config['CERTIFICATE_FOLDER'] = os.path.join(app.config['UPLOAD_FOLDER'], 'certificates')
# app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
# os.makedirs(app.config['CERTIFICATE_FOLDER'], exist_ok=True)

# # --- API Key Configuration ---
# SERP_API_KEY = os.getenv('SERPAPI_KEY')
# GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

# # Initialize AI client if available
# if GEMINI_API_KEY:
#     try:
#         client = genai.Client()
#         logger.info("Gemini Client configured successfully.")
#     except Exception as e:
#         logger.warning(f"Failed to initialize Gemini client: {e}")
#         client = None

# # Initialize OCR if available
# reader = None
# if OCR_AVAILABLE:
#     try:
#         reader = easyocr.Reader(['en'])
#         logger.info("EasyOCR initialized successfully.")
#     except Exception as e:
#         logger.warning(f"Failed to initialize EasyOCR: {e}")
#         reader = None

# # --- Pydantic Models for Structured Output ---
# class ScorePartition(BaseModel):
#     name: str = Field(description="Name of the scoring category")
#     weight: int = Field(ge=0, le=100, description="The percentage weight of this category")
#     details: str = Field(description="Brief explanation of how this part of the score was determined")

# class StudentAnalysisOutput(BaseModel):
#     trust_score: int = Field(ge=0, le=100, description="The overall trust score from 0 to 100")
#     summary: str = Field(description="A concise summary explaining the reasoning for the score")
#     score_partitions: List[ScorePartition] = Field(description="A breakdown of the trust score into weighted categories")
#     sources_used: List[str] = Field(description="A list of the top 3-5 URLs of sources used for analysis")

# # --- Helper Functions ---
# def generate_credential_id():
#     """Generates a unique credential ID."""
#     return f"EVC-{uuid.uuid4().hex[:12].upper()}"

# def handle_error(e, context="Operation"):
#     """Centralized error handling"""
#     logger.error(f"{context} failed: {str(e)}")
#     logger.error(traceback.format_exc())
#     return jsonify({'error': f'{context} failed. Please try again.'}), 500

# # --- Core Service Classes ---
# class DatabaseManager:
#     """Manages all database interactions with better error handling."""
#     def __init__(self, db_path='edverify.db'):
#         self.db_path = db_path
#         self._init_database()

#     def _execute(self, query, params=(), commit=False, fetch=None):
#         """Execute database queries with proper error handling"""
#         try:
#             with sqlite3.connect(self.db_path) as conn:
#                 conn.row_factory = sqlite3.Row
#                 cursor = conn.cursor()
#                 cursor.execute(query, params)
                
#                 if commit:
#                     conn.commit()
                    
#                 if fetch == 'one':
#                     return cursor.fetchone()
#                 elif fetch == 'all':
#                     return cursor.fetchall()
#                 elif commit:
#                     return cursor.lastrowid
                    
#         except sqlite3.Error as e:
#             logger.error(f"Database error: {e}")
#             logger.error(f"Query: {query}")
#             logger.error(f"Params: {params}")
#             return None

#     def _init_database(self):
#         """Initialize database tables with proper schema"""
#         logger.info("Initializing database tables...")
        
#         # Users table
#         self._execute('''
#             CREATE TABLE IF NOT EXISTS users (
#                 id INTEGER PRIMARY KEY AUTOINCREMENT,
#                 email TEXT UNIQUE NOT NULL,
#                 password_hash TEXT NOT NULL,
#                 role TEXT NOT NULL CHECK(role IN ("student", "organization")),
#                 org_name TEXT,
#                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
#             )
#         ''', commit=True)
        
#         # Cache table
#         self._execute('''
#             CREATE TABLE IF NOT EXISTS cache (
#                 key TEXT PRIMARY KEY,
#                 value TEXT NOT NULL,
#                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
#             )
#         ''', commit=True)
        
#         # Verified claims table
#         self._execute('''
#             CREATE TABLE IF NOT EXISTS verified_claims (
#                 id INTEGER PRIMARY KEY AUTOINCREMENT,
#                 claim_hash TEXT UNIQUE NOT NULL,
#                 claim_title TEXT NOT NULL,
#                 issuing_org TEXT NOT NULL,
#                 trust_score INTEGER NOT NULL,
#                 verification_count INTEGER DEFAULT 1,
#                 last_verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
#             )
#         ''', commit=True)
        
#         # Reported claims table
#         self._execute('''
#             CREATE TABLE IF NOT EXISTS reported_claims (
#                 id INTEGER PRIMARY KEY AUTOINCREMENT,
#                 company_a TEXT NOT NULL,
#                 company_b TEXT,
#                 description TEXT NOT NULL,
#                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
#             )
#         ''', commit=True)
        
#         # Organizations table
#         self._execute('''
#             CREATE TABLE IF NOT EXISTS organizations (
#                 id INTEGER PRIMARY KEY AUTOINCREMENT,
#                 name TEXT UNIQUE NOT NULL,
#                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
#             )
#         ''', commit=True)
        
#         # Partnerships table
#         self._execute('''
#             CREATE TABLE IF NOT EXISTS partnerships (
#                 id INTEGER PRIMARY KEY AUTOINCREMENT,
#                 org_id INTEGER NOT NULL,
#                 partner_name TEXT NOT NULL,
#                 partnership_type TEXT NOT NULL,
#                 document_filename TEXT,
#                 status TEXT NOT NULL DEFAULT "Pending",
#                 verification_id TEXT,
#                 rejection_reason TEXT,
#                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
#                 FOREIGN KEY (org_id) REFERENCES organizations (id)
#             )
#         ''', commit=True)
        
#         # Issued credentials table
#         self._execute('''
#             CREATE TABLE IF NOT EXISTS issued_credentials (
#                 id INTEGER PRIMARY KEY AUTOINCREMENT,
#                 credential_id TEXT UNIQUE NOT NULL,
#                 org_id INTEGER NOT NULL,
#                 recipient_name TEXT NOT NULL,
#                 course_name TEXT NOT NULL,
#                 issue_date TEXT NOT NULL,
#                 certificate_filename TEXT,
#                 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
#                 FOREIGN KEY (org_id) REFERENCES organizations(id)
#             )
#         ''', commit=True)
        
#         logger.info("Database initialization complete.")

#     # --- User Methods ---
#     def create_user(self, email, password, role, org_name=None):
#         """Create a new user with proper validation"""
#         try:
#             password_hash = generate_password_hash(password)
            
#             if role == 'organization':
#                 if not org_name:
#                     return None
#                 # Create organization entry first
#                 org_id = self._execute(
#                     'INSERT OR IGNORE INTO organizations (name) VALUES (?)', 
#                     (org_name,), 
#                     commit=True
#                 )
#                 if not org_id:  # Organization already exists
#                     existing_org = self._execute(
#                         'SELECT id FROM organizations WHERE name = ?', 
#                         (org_name,), 
#                         fetch='one'
#                     )
#                     if existing_org:
#                         org_id = existing_org['id']
            
#             return self._execute(
#                 'INSERT INTO users (email, password_hash, role, org_name) VALUES (?, ?, ?, ?)', 
#                 (email, password_hash, role, org_name), 
#                 commit=True
#             )
#         except Exception as e:
#             logger.error(f"Error creating user: {e}")
#             return None

#     def find_user_by_email(self, email):
#         """Find user by email"""
#         return self._execute('SELECT * FROM users WHERE email = ?', (email,), fetch='one')

#     # --- Cache Methods ---
#     def get_cache(self, key):
#         """Retrieve cached value if not expired (24 hours)"""
#         try:
#             # Clean expired cache entries
#             self._execute(
#                 "DELETE FROM cache WHERE created_at < ?", 
#                 (datetime.now() - timedelta(days=1),), 
#                 commit=True
#             )
            
#             result = self._execute('SELECT value FROM cache WHERE key = ?', (key,), fetch='one')
#             if result:
#                 return json.loads(result['value'])
#             return None
#         except Exception as e:
#             logger.error(f"Cache retrieval error: {e}")
#             return None

#     def set_cache(self, key, value):
#         """Set cache value"""
#         try:
#             return self._execute(
#                 'INSERT OR REPLACE INTO cache (key, value, created_at) VALUES (?, ?, ?)', 
#                 (key, json.dumps(value), datetime.now()), 
#                 commit=True
#             )
#         except Exception as e:
#             logger.error(f"Cache set error: {e}")
#             return None

#     # --- Claim & Report Methods ---
#     def log_verified_claim(self, claim_title, issuing_org, trust_score):
#         """Log a verified claim with deduplication"""
#         try:
#             claim_hash = hashlib.md5(f"{claim_title}|{issuing_org}".lower().encode()).hexdigest()
#             existing = self._execute(
#                 'SELECT id, verification_count FROM verified_claims WHERE claim_hash = ?', 
#                 (claim_hash,), 
#                 fetch='one'
#             )
            
#             if existing:
#                 return self._execute(
#                     '''UPDATE verified_claims 
#                        SET trust_score = ?, verification_count = ?, last_verified_at = CURRENT_TIMESTAMP 
#                        WHERE claim_hash = ?''', 
#                     (trust_score, existing['verification_count'] + 1, claim_hash), 
#                     commit=True
#                 )
#             else:
#                 return self._execute(
#                     '''INSERT INTO verified_claims (claim_hash, claim_title, issuing_org, trust_score) 
#                        VALUES (?, ?, ?, ?)''', 
#                     (claim_hash, claim_title, issuing_org, trust_score), 
#                     commit=True
#                 )
#         except Exception as e:
#             logger.error(f"Error logging claim: {e}")
#             return None

#     def add_reported_claim(self, company_a, company_b, description):
#         """Add a user-reported claim"""
#         return self._execute(
#             'INSERT INTO reported_claims (company_a, company_b, description) VALUES (?, ?, ?)', 
#             (company_a, company_b, description), 
#             commit=True
#         )

#     def get_reports_for_companies(self, companies: List[str]):
#         """Get community reports for companies"""
#         if not companies:
#             return []
        
#         try:
#             placeholders = ','.join('?' for _ in companies)
#             query = f'''SELECT description FROM reported_claims 
#                        WHERE company_a IN ({placeholders}) OR company_b IN ({placeholders}) 
#                        ORDER BY created_at DESC LIMIT 5'''
#             results = self._execute(query, companies + companies, fetch='all')
#             return [row['description'] for row in results] if results else []
#         except Exception as e:
#             logger.error(f"Error getting reports: {e}")
#             return []

#     def get_top_verified_claims(self, limit=10):
#         """Get top verified claims by verification count"""
#         return self._execute(
#             '''SELECT claim_title, issuing_org, verification_count, trust_score 
#                FROM verified_claims 
#                ORDER BY verification_count DESC 
#                LIMIT ?''', 
#             (limit,), 
#             fetch='all'
#         )

#     # --- Organization Methods ---
#     def get_org_by_name(self, org_name):
#         """Get organization by name"""
#         return self._execute(
#             'SELECT id, name FROM organizations WHERE name = ?', 
#             (org_name,), 
#             fetch='one'
#         )

#     def add_partnership(self, org_id, partner_name, partnership_type, document_filename):
#         """Add a new partnership"""
#         return self._execute(
#             '''INSERT INTO partnerships (org_id, partner_name, partnership_type, document_filename) 
#                VALUES (?, ?, ?, ?)''', 
#             (org_id, partner_name, partnership_type, document_filename), 
#             commit=True
#         )

#     def get_partnership_stats_by_org_id(self, org_id):
#         """Get partnership statistics for an organization"""
#         try:
#             verified = self._execute(
#                 "SELECT COUNT(*) as count FROM partnerships WHERE org_id = ? AND status = 'Verified'", 
#                 (org_id,), 
#                 fetch='one'
#             )
#             pending = self._execute(
#                 "SELECT COUNT(*) as count FROM partnerships WHERE org_id = ? AND status = 'Pending'", 
#                 (org_id,), 
#                 fetch='one'
#             )
#             rejected = self._execute(
#                 "SELECT COUNT(*) as count FROM partnerships WHERE org_id = ? AND status = 'Rejected'", 
#                 (org_id,), 
#                 fetch='one'
#             )
#             total_queries = self._execute(
#                 "SELECT COUNT(*) as count FROM verified_claims", 
#                 fetch='one'
#             )
            
#             return {
#                 'verified': verified['count'] if verified else 0,
#                 'pending': pending['count'] if pending else 0,
#                 'rejected': rejected['count'] if rejected else 0,
#                 'trust_score_queries': total_queries['count'] if total_queries else 0
#             }
#         except Exception as e:
#             logger.error(f"Error getting partnership stats: {e}")
#             return {'verified': 0, 'pending': 0, 'rejected': 0, 'trust_score_queries': 0}

#     # --- Credential Methods ---
#     def issue_credential(self, org_id, recipient_name, course_name, certificate_filename):
#         """Issue a new credential"""
#         try:
#             credential_id = generate_credential_id()
#             issue_date = datetime.now().strftime("%Y-%m-%d")
            
#             return self._execute(
#                 '''INSERT INTO issued_credentials 
#                    (credential_id, org_id, recipient_name, course_name, issue_date, certificate_filename) 
#                    VALUES (?, ?, ?, ?, ?, ?)''',
#                 (credential_id, org_id, recipient_name, course_name, issue_date, certificate_filename),
#                 commit=True
#             )
#         except Exception as e:
#             logger.error(f"Error issuing credential: {e}")
#             return None

#     def get_credential_by_id(self, credential_id):
#         """Get credential details by ID"""
#         return self._execute(
#             '''SELECT c.credential_id, c.recipient_name, c.course_name, c.issue_date, 
#                       c.certificate_filename, o.name as org_name
#                FROM issued_credentials c
#                JOIN organizations o ON c.org_id = o.id
#                WHERE c.credential_id = ?''',
#             (credential_id,),
#             fetch='one'
#         )

#     def search_claims(self, search_term):
#         """Search for claims"""
#         try:
#             term = f'%{search_term}%'
#             return self._execute(
#                 '''SELECT claim_title, issuing_org, trust_score, 'Claim' as type 
#                    FROM verified_claims 
#                    WHERE claim_title LIKE ? OR issuing_org LIKE ?''',
#                 (term, term),
#                 fetch='all'
#             )
#         except Exception as e:
#             logger.error(f"Error searching claims: {e}")
#             return []

# class TextExtractor:
#     """Extract text from various file types with better error handling"""
    
#     def extract(self, file_path, file_ext):
#         """Extract text from file based on extension"""
#         try:
#             if file_ext.lower() in ['png', 'jpg', 'jpeg'] and reader:
#                 results = reader.readtext(file_path, detail=0)
#                 return '\n'.join(results), "OCR"
#             elif file_ext.lower() == 'pdf' and PDF_AVAILABLE:
#                 with fitz.open(file_path) as doc:
#                     text = ""
#                     for page in doc:
#                         text += page.get_text()
#                     return text, "PDF"
#             else:
#                 return "", "Unsupported format"
#         except Exception as e:
#             logger.error(f"Text extraction failed: {e}")
#             return "", "Error"

# class EntityRecognizer:
#     """Recognize named entities from text"""
    
#     def recognize(self, text):
#         """Extract companies and topics from text"""
#         if not NLP_AVAILABLE or not text.strip():
#             return {'companies': [], 'topics': []}
        
#         try:
#             doc = nlp(text)
#             companies = []
#             topics = []
            
#             # Extract organizations
#             for ent in doc.ents:
#                 if ent.label_ == "ORG" and len(ent.text.strip()) > 1:
#                     companies.append(ent.text.strip())
            
#             # Extract noun chunks as topics
#             for chunk in doc.noun_chunks:
#                 if (chunk.root.pos_ in ["NOUN", "PROPN"] and 
#                     len(chunk.text.split()) < 5 and 
#                     len(chunk.text.strip()) > 2):
#                     topics.append(chunk.text.strip())
            
#             # Remove duplicates and limit results
#             companies = list(set(companies))[:5]
#             topics = [t for t in list(set(topics)) if t not in companies][:5]
            
#             return {'companies': companies, 'topics': topics}
            
#         except Exception as e:
#             logger.error(f"Entity recognition failed: {e}")
#             return {'companies': [], 'topics': []}

# class VerificationService:
#     """Handle verification logic with improved error handling"""
    
#     def __init__(self, db_manager: DatabaseManager):
#         self.db = db_manager

#     def search_web(self, query):
#         """Search the web with caching"""
#         if not SERPAPI_AVAILABLE or not SERP_API_KEY:
#             logger.warning("Web search not available")
#             return []
        
#         try:
#             cache_key = f"search_{hashlib.md5(query.encode()).hexdigest()}"
#             cached = self.db.get_cache(cache_key)
            
#             if cached:
#                 logger.info(f"Cache hit for web search: {query}")
#                 return cached
            
#             logger.info(f"Performing web search: {query}")
#             params = {
#                 "q": query,
#                 "api_key": SERP_API_KEY,
#                 "num": 10,
#                 "hl": "en",
#                 "gl": "us"
#             }
            
#             search = GoogleSearch(params)
#             results = search.get_dict().get('organic_results', [])
            
#             # Cache the results
#             self.db.set_cache(cache_key, results)
#             return results
            
#         except Exception as e:
#             logger.error(f"Web search failed: {e}")
#             return []

#     def analyze_claim(self, companies: List[str], topics: List[str] = [], search_results: List[Dict] = []):
#         """Analyze claim using AI with fallback logic"""
#         if not client:
#             # Fallback analysis when AI is not available
#             return self._fallback_analysis(companies, topics, search_results)
        
#         try:
#             # Create cache key
#             analysis_content = json.dumps({
#                 "companies": sorted(companies), 
#                 "topics": sorted(topics)
#             })
#             cache_key = f"analysis_{hashlib.md5(analysis_content.encode()).hexdigest()}"
            
#             # Check cache
#             cached = self.db.get_cache(cache_key)
#             if cached:
#                 logger.info("Cache hit for analysis")
#                 return cached
            
#             # Get community reports
#             community_reports = self.db.get_reports_for_companies(companies)
#             reports_context = "No community reports found."
#             if community_reports:
#                 reports_context = "Community reports:\n- " + "\n- ".join(community_reports)
            
#             # Prepare search context
#             search_context = ""
#             if search_results:
#                 search_context = "\n".join([
#                     f"- {res.get('title', 'No title')}: {res.get('snippet', 'No snippet')}" 
#                     for res in search_results[:5]
#                 ])
            
#             # Create prompt
#             prompt = f"""
#             Analyze the following information to generate a trust score:

#             **Entities:**
#             - Companies: {', '.join(companies) if companies else "N/A"}
#             - Topics: {', '.join(topics) if topics else "N/A"}

#             **Web Search Results:**
#             {search_context if search_context else "No search results available."}

#             **Community Reports:**
#             {reports_context}

#             Provide a JSON response with:
#             1. trust_score (0-100)
#             2. summary (2-3 sentences)
#             3. score_partitions (2-4 factors with name, weight %, details)
#             4. sources_used (3-5 URLs from search results)
#             """
            
#             # Generate response
#             response = client.models.generate_content(
#                 model="gemini-2.5-flash",
#                 contents=prompt,
#                 config={
#                     "response_mime_type": "application/json",
#                     "response_schema": StudentAnalysisOutput,
#                     "thinking_config": types.ThinkingConfig(thinking_budget=0),
#                 }
#             )
            
#             analysis = json.loads(response.text)
            
#             # Cache successful analysis
#             self.db.set_cache(cache_key, analysis)
            
#             # Log verified claim
#             if topics and companies:
#                 self.db.log_verified_claim(topics[0], companies[0], analysis['trust_score'])
            
#             return analysis
            
#         except Exception as e:
#             logger.error(f"AI analysis failed: {e}")
#             return self._fallback_analysis(companies, topics, search_results)

#     def _fallback_analysis(self, companies, topics, search_results):
#         """Fallback analysis when AI is not available"""
#         # Simple rule-based scoring
#         base_score = 50
        
#         # Adjust based on search results
#         if search_results:
#             base_score += min(len(search_results) * 5, 30)
        
#         # Adjust based on company recognition
#         if companies:
#             base_score += min(len(companies) * 10, 20)
        
#         return {
#             "trust_score": min(base_score, 100),
#             "summary": f"Basic analysis completed. Found {len(companies)} companies and {len(search_results)} search results.",
#             "score_partitions": [
#                 {
#                     "name": "Search Results",
#                     "weight": 60,
#                     "details": f"Found {len(search_results)} relevant search results"
#                 },
#                 {
#                     "name": "Entity Recognition",
#                     "weight": 40,
#                     "details": f"Identified {len(companies)} companies"
#                 }
#             ],
#             "sources_used": [res.get('link', '') for res in search_results[:3] if res.get('link')]
#         }

# # --- Initialize Services ---
# db = DatabaseManager()
# text_extractor = TextExtractor()
# entity_recognizer = EntityRecognizer()
# verification_service = VerificationService(db)

# # --- API Endpoints ---

# @app.route('/health', methods=['GET'])
# def health_check():
#     """Health check endpoint"""
#     return jsonify({
#         'status': 'healthy',
#         'ocr_available': OCR_AVAILABLE,
#         'nlp_available': NLP_AVAILABLE,
#         'ai_available': client is not None,
#         'search_available': SERPAPI_AVAILABLE and SERP_API_KEY is not None
#     })

# # --- Auth Endpoints ---
# @app.route('/signup', methods=['POST'])
# def signup():
#     """User signup endpoint"""
#     try:
#         data = request.get_json()
#         if not data:
#             return jsonify({'error': 'No data provided'}), 400
        
#         email = data.get('email', '').strip()
#         password = data.get('password', '').strip()
#         role = data.get('role', '').strip()
#         org_name = data.get('org_name', '').strip() if data.get('org_name') else None

#         # Validation
#         if not all([email, password, role]):
#             return jsonify({'error': 'Email, password, and role are required'}), 400
        
#         if role not in ['student', 'organization']:
#             return jsonify({'error': 'Invalid role. Must be "student" or "organization"'}), 400
        
#         if role == 'organization' and not org_name:
#             return jsonify({'error': 'Organization name is required for organization accounts'}), 400

#         # Check if user exists
#         if db.find_user_by_email(email):
#             return jsonify({'error': 'User with this email already exists'}), 409
        
#         # Create user
#         user_id = db.create_user(email, password, role, org_name)
#         if user_id:
#             return jsonify({
#                 'message': 'User created successfully',
#                 'user_id': user_id
#             }), 201
#         else:
#             return jsonify({'error': 'Failed to create user'}), 500
            
#     except Exception as e:
#         return handle_error(e, "User signup")

# @app.route('/login', methods=['POST'])
# def login():
#     """User login endpoint"""
#     try:
#         data = request.get_json()
#         if not data:
#             return jsonify({'error': 'No data provided'}), 400
        
#         email = data.get('email', '').strip()
#         password = data.get('password', '').strip()
        
#         if not all([email, password]):
#             return jsonify({'error': 'Email and password are required'}), 400
        
#         user_row = db.find_user_by_email(email)
        
#         if user_row and check_password_hash(user_row['password_hash'], password):
#             user_info = dict(user_row)
#             del user_info['password_hash']  # Never send hash to client
#             return jsonify({
#                 'message': 'Login successful',
#                 'user': user_info
#             }), 200
#         else:
#             return jsonify({'error': 'Invalid email or password'}), 401
            
#     except Exception as e:
#         return handle_error(e, "User login")

# # --- Student Dashboard Endpoints ---
# @app.route('/student/verify-document', methods=['POST'])
# def verify_document():
#     """Verify uploaded document"""
#     try:
#         if 'document' not in request.files:
#             return jsonify({'error': 'No document file provided'}), 400
        
#         file = request.files['document']
#         if not file or not file.filename:
#             return jsonify({'error': 'Invalid file'}), 400

#         # Secure filename
#         filename = secure_filename(file.filename)
#         if not filename:
#             return jsonify({'error': 'Invalid filename'}), 400
        
#         # Check file extension
#         if '.' not in filename:
#             return jsonify({'error': 'File must have an extension'}), 400
        
#         file_ext = filename.rsplit('.', 1)[1].lower()
#         allowed_extensions = ['pdf', 'png', 'jpg', 'jpeg']
        
#         if file_ext not in allowed_extensions:
#             return jsonify({'error': f'File type not supported. Allowed: {", ".join(allowed_extensions)}'}), 400

#         # Save file temporarily
#         file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
#         file.save(file_path)

#         try:
#             # Extract text
#             text, extraction_method = text_extractor.extract(file_path, file_ext)
            
#             if not text.strip():
#                 return jsonify({
#                     'error': 'Could not extract readable text from the document',
#                     'extraction_method': extraction_method
#                 }), 400

#             # Recognize entities
#             entities = entity_recognizer.recognize(text)
            
#             if not entities.get('companies'):
#                 return jsonify({
#                     'error': 'Could not identify any companies or organizations in the document',
#                     'extracted_text_preview': text[:500] + '...' if len(text) > 500 else text,
#                     'entities_found': entities
#                 }), 400

#             # Perform web search
#             search_query = f'"{entities["companies"][0]}"'
#             if entities.get('topics') and entities['topics']:
#                 search_query += f' "{entities["topics"][0]}"'
            
#             search_results = verification_service.search_web(search_query)
            
#             # Analyze the claim
#             analysis = verification_service.analyze_claim(
#                 entities['companies'], 
#                 entities.get('topics', []), 
#                 search_results
#             )

#             return jsonify(analysis), 200

#         finally:
#             # Clean up uploaded file
#             if os.path.exists(file_path):
#                 try:
#                     os.remove(file_path)
#                 except Exception as cleanup_error:
#                     logger.warning(f"Failed to cleanup file {file_path}: {cleanup_error}")

#     except Exception as e:
#         return handle_error(e, "Document verification")

# @app.route('/student/check-collaboration', methods=['POST'])
# def check_collaboration():
#     """Check collaboration between two companies"""
#     try:
#         data = request.get_json()
#         if not data:
#             return jsonify({'error': 'No data provided'}), 400
        
#         company_a = data.get('company_a', '').strip()
#         company_b = data.get('company_b', '').strip()

#         if not all([company_a, company_b]):
#             return jsonify({'error': 'Both company_a and company_b are required'}), 400

#         companies = [company_a, company_b]
#         topics = [f"collaboration between {company_a} and {company_b}"]
        
#         # Create search query
#         search_query = f'"{company_a}" "{company_b}" partnership OR collaboration OR joint venture'
        
#         # Perform web search
#         search_results = verification_service.search_web(search_query)
        
#         # Analyze the collaboration
#         analysis = verification_service.analyze_claim(companies, topics, search_results)
        
#         return jsonify(analysis), 200
        
#     except Exception as e:
#         return handle_error(e, "Collaboration check")

# @app.route('/student/top-claims', methods=['GET'])
# def top_claims():
#     """Get top verified claims"""
#     try:
#         claims = db.get_top_verified_claims()
#         if claims:
#             return jsonify([dict(row) for row in claims]), 200
#         else:
#             return jsonify([]), 200
#     except Exception as e:
#         return handle_error(e, "Fetching top claims")

# @app.route('/student/report-claim', methods=['POST'])
# def report_claim():
#     """Report a suspicious claim"""
#     try:
#         data = request.get_json()
#         if not data:
#             return jsonify({'error': 'No data provided'}), 400
        
#         company_a = data.get('company_a', '').strip()
#         company_b = data.get('company_b', '').strip() if data.get('company_b') else None
#         description = data.get('description', '').strip()

#         if not all([company_a, description]):
#             return jsonify({'error': 'Company A and description are required'}), 400

#         if len(description) < 10:
#             return jsonify({'error': 'Description must be at least 10 characters long'}), 400

#         result = db.add_reported_claim(company_a, company_b, description)
#         if result:
#             return jsonify({'message': 'Claim reported successfully. Thank you for contributing.'}), 201
#         else:
#             return jsonify({'error': 'Failed to report claim'}), 500
            
#     except Exception as e:
#         return handle_error(e, "Reporting claim")

# # --- Organization Dashboard Endpoints ---
# @app.route('/organization/<org_name>/stats', methods=['GET'])
# def get_organization_stats(org_name):
#     """Get organization statistics"""
#     try:
#         org = db.get_org_by_name(org_name)
#         if not org:
#             return jsonify({'error': 'Organization not found'}), 404
        
#         stats = db.get_partnership_stats_by_org_id(org['id'])
#         return jsonify(stats), 200
        
#     except Exception as e:
#         return handle_error(e, "Fetching organization stats")

# @app.route('/organization/<org_name>/partnerships', methods=['POST'])
# def submit_partnership(org_name):
#     """Submit partnership for verification"""
#     try:
#         org = db.get_org_by_name(org_name)
#         if not org:
#             return jsonify({'error': 'Organization not found'}), 404
        
#         if 'mou_document' not in request.files:
#             return jsonify({'error': 'MOU document is required'}), 400
        
#         partner_name = request.form.get('partner_name', '').strip()
#         partnership_type = request.form.get('partnership_type', '').strip()
        
#         if not all([partner_name, partnership_type]):
#             return jsonify({'error': 'Partner name and partnership type are required'}), 400
        
#         file = request.files['mou_document']
#         if not file or not file.filename:
#             return jsonify({'error': 'Invalid document file'}), 400
        
#         # Validate file type
#         allowed_extensions = ['pdf', 'png', 'jpg', 'jpeg']
#         filename = secure_filename(file.filename)
        
#         if not filename or '.' not in filename:
#             return jsonify({'error': 'Invalid filename'}), 400
        
#         file_ext = filename.rsplit('.', 1)[1].lower()
#         if file_ext not in allowed_extensions:
#             return jsonify({'error': f'File type not supported. Allowed: {", ".join(allowed_extensions)}'}), 400
        
#         # Create unique filename
#         unique_filename = f"{org['id']}_{int(datetime.now().timestamp())}_{filename}"
#         file_path = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
#         file.save(file_path)

#         # Add partnership to database
#         partnership_id = db.add_partnership(org['id'], partner_name, partnership_type, unique_filename)
        
#         if partnership_id:
#             return jsonify({
#                 'message': 'Partnership submitted for verification',
#                 'partnership_id': partnership_id
#             }), 201
#         else:
#             # Clean up file if database insert failed
#             if os.path.exists(file_path):
#                 os.remove(file_path)
#             return jsonify({'error': 'Failed to save partnership'}), 500
            
#     except Exception as e:
#         return handle_error(e, "Partnership submission")

# @app.route('/organization/credentials/issue', methods=['POST'])
# def issue_credential():
#     """Issue a verifiable credential"""
#     try:
#         org_name = request.form.get('org_name', '').strip()
#         recipient_name = request.form.get('recipient_name', '').strip()
#         course_name = request.form.get('course_name', '').strip()
        
#         if not all([org_name, recipient_name, course_name]):
#             return jsonify({'error': 'Organization name, recipient name, and course name are required'}), 400
        
#         org = db.get_org_by_name(org_name)
#         if not org:
#             return jsonify({'error': 'Organization not found'}), 404

#         if 'certificate_prototype' not in request.files:
#             return jsonify({'error': 'Certificate file is required'}), 400

#         file = request.files['certificate_prototype']
#         if not file or not file.filename:
#             return jsonify({'error': 'Invalid certificate file'}), 400
        
#         # Validate file type (only PDF for certificates)
#         filename = secure_filename(file.filename)
#         if not filename or not filename.lower().endswith('.pdf'):
#             return jsonify({'error': 'Certificate must be a PDF file'}), 400

#         # Create unique filename for certificate
#         unique_filename = f"cert_{org['id']}_{uuid.uuid4().hex[:8]}_{filename}"
#         file_path = os.path.join(app.config['CERTIFICATE_FOLDER'], unique_filename)
#         file.save(file_path)

#         # Issue credential
#         credential_id = db.issue_credential(org['id'], recipient_name, course_name, unique_filename)
        
#         if credential_id:
#             # Get the issued credential details
#             issued_credential = db._execute(
#                 'SELECT credential_id FROM issued_credentials WHERE id = ?', 
#                 (credential_id,), 
#                 fetch='one'
#             )
            
#             if issued_credential:
#                 credential_details = db.get_credential_by_id(issued_credential['credential_id'])
#                 return jsonify({
#                     'message': 'Credential issued successfully',
#                     'credential': dict(credential_details) if credential_details else None
#                 }), 201
#             else:
#                 return jsonify({'error': 'Failed to retrieve issued credential'}), 500
#         else:
#             # Clean up file if database insert failed
#             if os.path.exists(file_path):
#                 os.remove(file_path)
#             return jsonify({'error': 'Failed to issue credential'}), 500
            
#     except Exception as e:
#         return handle_error(e, "Credential issuance")

# # --- Public/Shared Endpoints ---
# @app.route('/search', methods=['GET'])
# def search():
#     """Search for verified claims"""
#     try:
#         query = request.args.get('q', '').strip()
#         if not query:
#             return jsonify({'error': 'Search query "q" parameter is required'}), 400
        
#         if len(query) < 2:
#             return jsonify({'error': 'Search query must be at least 2 characters long'}), 400
        
#         results = db.search_claims(query)
#         return jsonify([dict(row) for row in results] if results else []), 200
        
#     except Exception as e:
#         return handle_error(e, "Search")

# @app.route('/credentials/verify/<credential_id>', methods=['GET'])
# def verify_credential(credential_id):
#     """Verify a credential by ID"""
#     try:
#         if not credential_id or not credential_id.startswith('EVC-'):
#             return jsonify({'verified': False, 'error': 'Invalid credential ID format'}), 400
        
#         credential = db.get_credential_by_id(credential_id)
        
#         if credential:
#             return jsonify({
#                 'verified': True,
#                 'details': dict(credential)
#             }), 200
#         else:
#             return jsonify({
#                 'verified': False,
#                 'error': 'Credential ID not found'
#             }), 404
            
#     except Exception as e:
#         logger.error(f"Credential verification failed: {e}")
#         return jsonify({
#             'verified': False,
#             'error': 'Verification failed'
#         }), 500

# @app.route('/credentials/view/<path:filename>', methods=['GET'])
# def view_certificate(filename):
#     """View certificate file"""
#     try:
#         return send_from_directory(app.config['CERTIFICATE_FOLDER'], filename)
#     except Exception as e:
#         logger.error(f"Certificate viewing failed: {e}")
#         return jsonify({'error': 'Certificate not found'}), 404

# # --- Admin Endpoints ---
# @app.route('/admin/partnerships/<int:partnership_id>/update_status', methods=['PUT'])
# def update_partnership_status_admin(partnership_id):
#     """Update partnership status (admin only)"""
#     try:
#         data = request.get_json()
#         if not data:
#             return jsonify({'error': 'No data provided'}), 400
        
#         new_status = data.get('status', '').strip()
#         reason = data.get('reason', '').strip() if data.get('reason') else None
        
#         if new_status not in ['Verified', 'Rejected']:
#             return jsonify({'error': 'Status must be either "Verified" or "Rejected"'}), 400
        
#         if new_status == 'Rejected' and not reason:
#             return jsonify({'error': 'Rejection reason is required when rejecting a partnership'}), 400
        
#         success = db.update_partnership_status(partnership_id, new_status, reason)
        
#         if success:
#             return jsonify({'message': f'Partnership status updated to {new_status}'}), 200
#         else:
#             return jsonify({'error': 'Failed to update partnership status'}), 500
            
#     except Exception as e:
#         return handle_error(e, "Partnership status update")

# # --- Error Handlers ---
# @app.errorhandler(404)
# def not_found(error):
#     return jsonify({'error': 'Endpoint not found'}), 404

# @app.errorhandler(405)
# def method_not_allowed(error):
#     return jsonify({'error': 'Method not allowed'}), 405

# @app.errorhandler(413)
# def request_entity_too_large(error):
#     return jsonify({'error': 'File too large. Maximum size is 16MB'}), 413

# @app.errorhandler(500)
# def internal_server_error(error):
#     return jsonify({'error': 'Internal server error'}), 500

# if __name__ == '__main__':
#     logger.info("Starting EdVerify Flask application...")
#     logger.info(f"OCR Available: {OCR_AVAILABLE}")
#     logger.info(f"NLP Available: {NLP_AVAILABLE}")
#     logger.info(f"AI Available: {client is not None}")
#     logger.info(f"Search Available: {SERPAPI_AVAILABLE and SERP_API_KEY is not None}")
    
#     app.run(debug=True, host='0.0.0.0', port=5000)

























#old+new



from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import sqlite3
import hashlib
import json
import os
import re
import uuid
from datetime import datetime, timedelta
import logging
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv
from typing import List, Dict, Optional
import traceback
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

load_dotenv()
# Optional imports - graceful fallback if not available
try:
    import easyocr
    OCR_AVAILABLE = True
except ImportError:
    OCR_AVAILABLE = False
    print("Warning: EasyOCR not available. OCR functionality will be disabled.")

try:
    import spacy
    nlp = spacy.load("en_core_web_sm")
    NLP_AVAILABLE = True
except (ImportError, OSError):
    NLP_AVAILABLE = False
    print("Warning: spaCy not available. NLP functionality will be limited.")


from serpapi import GoogleSearch

SERPAPI_AVAILABLE = True
print("INFO:__main__:Successfully imported serpapi. Web search is available.")

try:
    import fitz  # PyMuPDF
    PDF_AVAILABLE = True
except ImportError:
    PDF_AVAILABLE = False
    print("Warning: PyMuPDF not available. PDF processing will be disabled.")

# --- Configuration & Initialization ---p
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}})

# --- File Upload Configuration ---
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['CERTIFICATE_FOLDER'] = os.path.join(app.config['UPLOAD_FOLDER'], 'certificates')
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(app.config['CERTIFICATE_FOLDER'], exist_ok=True)

# --- API Key Configuration ---
SERP_API_KEY = os.getenv('SERPAPI_KEY')
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

# Initialize AI client if available
if GEMINI_API_KEY:
    try:
        client = genai.Client()
        logger.info("Gemini Client configured successfully.")
    except Exception as e:
        logger.warning(f"Failed to initialize Gemini client: {e}")
        client = None

# Initialize OCR if available
reader = None
if OCR_AVAILABLE:
    try:
        reader = easyocr.Reader(['en'])
        logger.info("EasyOCR initialized successfully.")
    except Exception as e:
        logger.warning(f"Failed to initialize EasyOCR: {e}")
        reader = None

# --- Pydantic Models for Structured Output ---
class ScorePartition(BaseModel):
    name: str = Field(description="Name of the scoring category")
    weight: int = Field(ge=0, le=100, description="The percentage weight of this category")
    details: str = Field(description="Brief explanation of how this part of the score was determined")

class StudentAnalysisOutput(BaseModel):
    trust_score: int = Field(ge=0, le=100, description="The overall trust score from 0 to 100")
    summary: str = Field(description="A concise summary explaining the reasoning for the score")
    score_partitions: List[ScorePartition] = Field(description="A breakdown of the trust score into weighted categories")
    sources_used: List[str] = Field(description="A list of the top 3-5 URLs of sources used for analysis")

# --- Helper Functions ---
def generate_credential_id():
    """Generates a unique credential ID."""
    return f"EVC-{uuid.uuid4().hex[:12].upper()}"

def handle_error(e, context="Operation"):
    """Centralized error handling"""
    logger.error(f"{context} failed: {str(e)}")
    logger.error(traceback.format_exc())
    return jsonify({'error': f'{context} failed. Please try again.'}), 500

# --- Core Service Classes ---
class DatabaseManager:
    """Manages all database interactions with better error handling."""
    def __init__(self, db_path='edverify.db'):
        self.db_path = db_path
        self._init_database()

    def _execute(self, query, params=(), commit=False, fetch=None):
        """Execute database queries with proper error handling"""
        try:
            with sqlite3.connect(self.db_path) as conn:
                conn.row_factory = sqlite3.Row
                cursor = conn.cursor()
                cursor.execute(query, params)
                
                if commit:
                    conn.commit()
                    
                if fetch == 'one':
                    return cursor.fetchone()
                elif fetch == 'all':
                    return cursor.fetchall()
                elif commit:
                    return cursor.lastrowid
                    
        except sqlite3.Error as e:
            logger.error(f"Database error: {e}")
            logger.error(f"Query: {query}")
            logger.error(f"Params: {params}")
            return None

    def _init_database(self):
        """Initialize database tables with proper schema"""
        logger.info("Initializing database tables...")
        
        # Users table
        self._execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ("student", "organization")),
                org_name TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''', commit=True)
        
        # Cache table
        self._execute('''
            CREATE TABLE IF NOT EXISTS cache (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''', commit=True)
        
        # Verified claims table
        self._execute('''
            CREATE TABLE IF NOT EXISTS verified_claims (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                claim_hash TEXT UNIQUE NOT NULL,
                claim_title TEXT NOT NULL,
                issuing_org TEXT NOT NULL,
                trust_score INTEGER NOT NULL,
                verification_count INTEGER DEFAULT 1,
                last_verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''', commit=True)
        
        # Reported claims table
        self._execute('''
            CREATE TABLE IF NOT EXISTS reported_claims (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                company_a TEXT NOT NULL,
                company_b TEXT,
                description TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''', commit=True)
        
        # Organizations table
        self._execute('''
            CREATE TABLE IF NOT EXISTS organizations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''', commit=True)
        
        # Partnerships table
        self._execute('''
            CREATE TABLE IF NOT EXISTS partnerships (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                org_id INTEGER NOT NULL,
                partner_name TEXT NOT NULL,
                partnership_type TEXT NOT NULL,
                document_filename TEXT,
                status TEXT NOT NULL DEFAULT "Pending",
                verification_id TEXT,
                rejection_reason TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (org_id) REFERENCES organizations (id)
            )
        ''', commit=True)
        
        # Issued credentials table
        self._execute('''
            CREATE TABLE IF NOT EXISTS issued_credentials (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                credential_id TEXT UNIQUE NOT NULL,
                org_id INTEGER NOT NULL,
                recipient_name TEXT NOT NULL,
                course_name TEXT NOT NULL,
                issue_date TEXT NOT NULL,
                certificate_filename TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (org_id) REFERENCES organizations(id)
            )
        ''', commit=True)
        
        logger.info("Database initialization complete.")

    # --- User Methods ---
    def create_user(self, email, password, role, org_name=None):
        """Create a new user with proper validation"""
        try:
            password_hash = generate_password_hash(password)
            
            if role == 'organization':
                if not org_name:
                    return None
                # Create organization entry first
                org_id = self._execute(
                    'INSERT OR IGNORE INTO organizations (name) VALUES (?)', 
                    (org_name,), 
                    commit=True
                )
                if not org_id:  # Organization already exists
                    existing_org = self._execute(
                        'SELECT id FROM organizations WHERE name = ?', 
                        (org_name,), 
                        fetch='one'
                    )
                    if existing_org:
                        org_id = existing_org['id']
            
            return self._execute(
                'INSERT INTO users (email, password_hash, role, org_name) VALUES (?, ?, ?, ?)', 
                (email, password_hash, role, org_name), 
                commit=True
            )
        except Exception as e:
            logger.error(f"Error creating user: {e}")
            return None

    def find_user_by_email(self, email):
        """Find user by email"""
        return self._execute('SELECT * FROM users WHERE email = ?', (email,), fetch='one')

    # --- Cache Methods ---
    def get_cache(self, key):
        """Retrieve cached value if not expired (24 hours)"""
        try:
            # Clean expired cache entries
            self._execute(
                "DELETE FROM cache WHERE created_at < ?", 
                (datetime.now() - timedelta(days=1),), 
                commit=True
            )
            
            result = self._execute('SELECT value FROM cache WHERE key = ?', (key,), fetch='one')
            if result:
                return json.loads(result['value'])
            return None
        except Exception as e:
            logger.error(f"Cache retrieval error: {e}")
            return None

    def set_cache(self, key, value):
        """Set cache value"""
        try:
            return self._execute(
                'INSERT OR REPLACE INTO cache (key, value, created_at) VALUES (?, ?, ?)', 
                (key, json.dumps(value), datetime.now()), 
                commit=True
            )
        except Exception as e:
            logger.error(f"Cache set error: {e}")
            return None

    # --- Claim & Report Methods ---
    def log_verified_claim(self, claim_title, issuing_org, trust_score):
        """Log a verified claim with deduplication"""
        try:
            claim_hash = hashlib.md5(f"{claim_title}|{issuing_org}".lower().encode()).hexdigest()
            existing = self._execute(
                'SELECT id, verification_count FROM verified_claims WHERE claim_hash = ?', 
                (claim_hash,), 
                fetch='one'
            )
            
            if existing:
                return self._execute(
                    '''UPDATE verified_claims 
                       SET trust_score = ?, verification_count = ?, last_verified_at = CURRENT_TIMESTAMP 
                       WHERE claim_hash = ?''', 
                    (trust_score, existing['verification_count'] + 1, claim_hash), 
                    commit=True
                )
            else:
                return self._execute(
                    '''INSERT INTO verified_claims (claim_hash, claim_title, issuing_org, trust_score) 
                       VALUES (?, ?, ?, ?)''', 
                    (claim_hash, claim_title, issuing_org, trust_score), 
                    commit=True
                )
        except Exception as e:
            logger.error(f"Error logging claim: {e}")
            return None

    def add_reported_claim(self, company_a, company_b, description):
        """Add a user-reported claim"""
        return self._execute(
            'INSERT INTO reported_claims (company_a, company_b, description) VALUES (?, ?, ?)', 
            (company_a, company_b, description), 
            commit=True
        )

    def get_reports_for_companies(self, companies: List[str]):
        """Get community reports for companies"""
        if not companies:
            return []
        
        try:
            placeholders = ','.join('?' for _ in companies)
            query = f'''SELECT description FROM reported_claims 
                       WHERE company_a IN ({placeholders}) OR company_b IN ({placeholders}) 
                       ORDER BY created_at DESC LIMIT 5'''
            results = self._execute(query, companies + companies, fetch='all')
            return [row['description'] for row in results] if results else []
        except Exception as e:
            logger.error(f"Error getting reports: {e}")
            return []

    def get_top_verified_claims(self, limit=10):
        """Get top verified claims by verification count"""
        return self._execute(
            '''SELECT claim_title, issuing_org, verification_count, trust_score 
               FROM verified_claims 
               ORDER BY verification_count DESC 
               LIMIT ?''', 
            (limit,), 
            fetch='all'
        )

    # --- Organization Methods ---
    def get_org_by_name(self, org_name):
        """Get organization by name"""
        return self._execute(
            'SELECT id, name FROM organizations WHERE name = ?', 
            (org_name,), 
            fetch='one'
        )

    def add_partnership(self, org_id, partner_name, partnership_type, document_filename):
        """Add a new partnership"""
        return self._execute(
            '''INSERT INTO partnerships (org_id, partner_name, partnership_type, document_filename) 
               VALUES (?, ?, ?, ?)''', 
            (org_id, partner_name, partnership_type, document_filename), 
            commit=True
        )

    def get_all_partnerships(self, org_id):
        """Get all partnerships for a given organization."""
        return self._execute(
            '''SELECT * FROM partnerships WHERE org_id = ? ORDER BY created_at DESC''',
            (org_id,),
            fetch='all'
        )

    def get_partnerships_by_status(self, org_id, status):
        """Get partnerships by status for a given organization."""
        return self._execute(
            '''SELECT * FROM partnerships WHERE org_id = ? AND status = ? ORDER BY created_at DESC''',
            (org_id, status),
            fetch='all'
        )

    def get_partnership_by_id(self, partnership_id):
        """Get a single partnership by ID."""
        return self._execute(
            '''SELECT p.*, o.name as org_name
               FROM partnerships p
               JOIN organizations o ON p.org_id = o.id
               WHERE p.id = ?''',
            (partnership_id,),
            fetch='one'
        )

    def get_partnership_stats_by_org_id(self, org_id):
        """Get partnership statistics for an organization"""
        try:
            verified = self._execute(
                "SELECT COUNT(*) as count FROM partnerships WHERE org_id = ? AND status = 'Verified'", 
                (org_id,), 
                fetch='one'
            )
            pending = self._execute(
                "SELECT COUNT(*) as count FROM partnerships WHERE org_id = ? AND status = 'Pending'", 
                (org_id,), 
                fetch='one'
            )
            rejected = self._execute(
                "SELECT COUNT(*) as count FROM partnerships WHERE org_id = ? AND status = 'Rejected'", 
                (org_id,), 
                fetch='one'
            )
            total_queries = self._execute(
                "SELECT COUNT(*) as count FROM verified_claims", 
                fetch='one'
            )
            
            return {
                'verified': verified['count'] if verified else 0,
                'pending': pending['count'] if pending else 0,
                'rejected': rejected['count'] if rejected else 0,
                'trust_score_queries': total_queries['count'] if total_queries else 0
            }
        except Exception as e:
            logger.error(f"Error getting partnership stats: {e}")
            return {'verified': 0, 'pending': 0, 'rejected': 0, 'trust_score_queries': 0}

    def update_partnership_status(self, partnership_id, new_status, reason=None):
        """Update the status of a partnership (for admin)."""
        try:
            if new_status == 'Rejected':
                return self._execute(
                    '''UPDATE partnerships SET status = ?, rejection_reason = ? WHERE id = ?''',
                    (new_status, reason, partnership_id),
                    commit=True
                )
            else:
                return self._execute(
                    '''UPDATE partnerships SET status = ?, rejection_reason = NULL WHERE id = ?''',
                    (new_status, partnership_id),
                    commit=True
                )
        except Exception as e:
            logger.error(f"Error updating partnership status: {e}")
            return False

    # --- Credential Methods ---
    def issue_credential(self, org_id, recipient_name, course_name, certificate_filename):
        """Issue a new credential"""
        try:
            credential_id = generate_credential_id()
            issue_date = datetime.now().strftime("%Y-%m-%d")
            
            return self._execute(
                '''INSERT INTO issued_credentials 
                   (credential_id, org_id, recipient_name, course_name, issue_date, certificate_filename) 
                   VALUES (?, ?, ?, ?, ?, ?)''',
                (credential_id, org_id, recipient_name, course_name, issue_date, certificate_filename),
                commit=True
            )
        except Exception as e:
            logger.error(f"Error issuing credential: {e}")
            return None

    def get_credential_by_id(self, credential_id):
        """Get credential details by ID"""
        return self._execute(
            '''SELECT c.credential_id, c.recipient_name, c.course_name, c.issue_date, 
                      c.certificate_filename, o.name as org_name
               FROM issued_credentials c
               JOIN organizations o ON c.org_id = o.id
               WHERE c.credential_id = ?''',
            (credential_id,),
            fetch='one'
        )

    def search_claims(self, search_term):
        """Search for claims"""
        try:
            term = f'%{search_term}%'
            return self._execute(
                '''SELECT claim_title, issuing_org, trust_score, 'Claim' as type 
                   FROM verified_claims 
                   WHERE claim_title LIKE ? OR issuing_org LIKE ?''',
                (term, term),
                fetch='all'
            )
        except Exception as e:
            logger.error(f"Error searching claims: {e}")
            return []

class TextExtractor:
    """Extract text from various file types with better error handling"""
    
    def extract(self, file_path, file_ext):
        """Extract text from file based on extension"""
        try:
            if file_ext.lower() in ['png', 'jpg', 'jpeg'] and reader:
                results = reader.readtext(file_path, detail=0)
                return '\n'.join(results), "OCR"
            elif file_ext.lower() == 'pdf' and PDF_AVAILABLE:
                with fitz.open(file_path) as doc:
                    text = ""
                    for page in doc:
                        text += page.get_text()
                    return text, "PDF"
            else:
                return "", "Unsupported format"
        except Exception as e:
            logger.error(f"Text extraction failed: {e}")
            return "", "Error"

class EntityRecognizer:
    """Recognize named entities from text"""
    
    def recognize(self, text):
        """Extract companies and topics from text"""
        if not NLP_AVAILABLE or not text.strip():
            return {'companies': [], 'topics': []}
        
        try:
            doc = nlp(text)
            companies = []
            topics = []
            
            # Extract organizations
            for ent in doc.ents:
                if ent.label_ == "ORG" and len(ent.text.strip()) > 1:
                    companies.append(ent.text.strip())
            
            # Extract noun chunks as topics
            for chunk in doc.noun_chunks:
                if (chunk.root.pos_ in ["NOUN", "PROPN"] and 
                    len(chunk.text.split()) < 5 and 
                    len(chunk.text.strip()) > 2):
                    topics.append(chunk.text.strip())
            
            # Remove duplicates and limit results
            companies = list(set(companies))[:5]
            topics = [t for t in list(set(topics)) if t not in companies][:5]
            
            return {'companies': companies, 'topics': topics}
            
        except Exception as e:
            logger.error(f"Entity recognition failed: {e}")
            return {'companies': [], 'topics': []}

class VerificationService:
    """Handle verification logic with improved error handling"""
    
    def __init__(self, db_manager: DatabaseManager):
        self.db = db_manager

    def search_web(self, query):
        """Search the web with caching"""
        if not SERPAPI_AVAILABLE or not SERP_API_KEY:
            logger.warning("Web search not available")
            return []
        
        try:
            cache_key = f"search_{hashlib.md5(query.encode()).hexdigest()}"
            cached = self.db.get_cache(cache_key)
            
            if cached:
                logger.info(f"Cache hit for web search: {query}")
                return cached
            
            logger.info(f"Performing web search: {query}")
            params = {
                "q": query,
                "api_key": SERP_API_KEY,
                "num": 10,
                "hl": "en",
                "gl": "us"
            }
            
            search = GoogleSearch(params)
            results = search.get_dict().get('organic_results', [])
            
            # Cache the results
            self.db.set_cache(cache_key, results)
            return results
            
        except Exception as e:
            logger.error(f"Web search failed: {e}")
            return []

    def analyze_claim(self, companies: List[str], topics: List[str] = [], search_results: List[Dict] = []):
        """Analyze claim using AI with fallback logic"""
        if not client:
            # Fallback analysis when AI is not available
            return self._fallback_analysis(companies, topics, search_results)
        
        try:
            # Create cache key
            analysis_content = json.dumps({
                "companies": sorted(companies), 
                "topics": sorted(topics)
            })
            cache_key = f"analysis_{hashlib.md5(analysis_content.encode()).hexdigest()}"
            
            # Check cache
            cached = self.db.get_cache(cache_key)
            if cached:
                logger.info("Cache hit for analysis")
                return cached
            
            # Get community reports
            community_reports = self.db.get_reports_for_companies(companies)
            reports_context = "No community reports found."
            if community_reports:
                reports_context = "Community reports:\n- " + "\n- ".join(community_reports)
            
            # Prepare search context
            search_context = ""
            if search_results:
                search_context = "\n".join([
                    f"- {res.get('title', 'No title')}: {res.get('snippet', 'No snippet')}" 
                    for res in search_results[:5]
                ])
            
            # Create prompt
            prompt = f"""
            Analyze the following information to generate a trust score:

            **Entities:**
            - Companies: {', '.join(companies) if companies else "N/A"}
            - Topics: {', '.join(topics) if topics else "N/A"}

            **Web Search Results:**
            {search_context if search_context else "No search results available."}

            **Community Reports:**
            {reports_context}

            Provide a JSON response with:
            1. trust_score (0-100)
            2. summary (2-3 sentences)
            3. score_partitions (2-4 factors with name, weight %, details)
            4. sources_used (3-5 URLs from search results)
            """
            
            # Generate response
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config={
                    "response_mime_type": "application/json",
                    "response_schema": StudentAnalysisOutput,
                    "thinking_config": types.ThinkingConfig(thinking_budget=0),
                }
            )
            
            analysis = json.loads(response.text)
            
            # Cache successful analysis
            self.db.set_cache(cache_key, analysis)
            
            # Log verified claim
            if topics and companies:
                self.db.log_verified_claim(topics[0], companies[0], analysis['trust_score'])
            
            return analysis
            
        except Exception as e:
            logger.error(f"AI analysis failed: {e}")
            return self._fallback_analysis(companies, topics, search_results)

    def _fallback_analysis(self, companies, topics, search_results):
        """Fallback analysis when AI is not available"""
        # Simple rule-based scoring
        base_score = 50
        
        # Adjust based on search results
        if search_results:
            base_score += min(len(search_results) * 5, 30)
        
        # Adjust based on company recognition
        if companies:
            base_score += min(len(companies) * 10, 20)
        
        return {
            "trust_score": min(base_score, 100),
            "summary": f"Basic analysis completed. Found {len(companies)} companies and {len(search_results)} search results.",
            "score_partitions": [
                {
                    "name": "Search Results",
                    "weight": 60,
                    "details": f"Found {len(search_results)} relevant search results"
                },
                {
                    "name": "Entity Recognition",
                    "weight": 40,
                    "details": f"Identified {len(companies)} companies"
                }
            ],
            "sources_used": [res.get('link', '') for res in search_results[:3] if res.get('link')]
        }

# --- Initialize Services ---
db = DatabaseManager()
text_extractor = TextExtractor()
entity_recognizer = EntityRecognizer()
verification_service = VerificationService(db)

# --- API Endpoints ---

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'ocr_available': OCR_AVAILABLE,
        'nlp_available': NLP_AVAILABLE,
        'ai_available': client is not None,
        'search_available': SERPAPI_AVAILABLE and SERP_API_KEY is not None
    })

# --- Auth Endpoints ---
@app.route('/signup', methods=['POST'])
def signup():
    """User signup endpoint"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        email = data.get('email', '').strip()
        password = data.get('password', '').strip()
        role = data.get('role', '').strip()
        org_name = data.get('org_name', '').strip() if data.get('org_name') else None

        # Validation
        if not all([email, password, role]):
            return jsonify({'error': 'Email, password, and role are required'}), 400
        
        if role not in ['student', 'organization']:
            return jsonify({'error': 'Invalid role. Must be "student" or "organization"'}), 400
        
        if role == 'organization' and not org_name:
            return jsonify({'error': 'Organization name is required for organization accounts'}), 400

        # Check if user exists
        if db.find_user_by_email(email):
            return jsonify({'error': 'User with this email already exists'}), 409
        
        # Create user
        user_id = db.create_user(email, password, role, org_name)
        if user_id:
            return jsonify({
                'message': 'User created successfully',
                'user_id': user_id
            }), 201
        else:
            return jsonify({'error': 'Failed to create user'}), 500
            
    except Exception as e:
        return handle_error(e, "User signup")

@app.route('/login', methods=['POST'])
def login():
    """User login endpoint"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        email = data.get('email', '').strip()
        password = data.get('password', '').strip()
        
        if not all([email, password]):
            return jsonify({'error': 'Email and password are required'}), 400
        
        user_row = db.find_user_by_email(email)
        
        if user_row and check_password_hash(user_row['password_hash'], password):
            user_info = dict(user_row)
            del user_info['password_hash']  # Never send hash to client
            return jsonify({
                'message': 'Login successful',
                'user': user_info
            }), 200
        else:
            return jsonify({'error': 'Invalid email or password'}), 401
            
    except Exception as e:
        return handle_error(e, "User login")

# --- Student Dashboard Endpoints ---
@app.route('/student/verify-document', methods=['POST'])
def verify_document():
    """Verify uploaded document"""
    try:
        if 'document' not in request.files:
            return jsonify({'error': 'No document file provided'}), 400
        
        file = request.files['document']
        if not file or not file.filename:
            return jsonify({'error': 'Invalid file'}), 400

        # Secure filename
        filename = secure_filename(file.filename)
        if not filename:
            return jsonify({'error': 'Invalid filename'}), 400
        
        # Check file extension
        if '.' not in filename:
            return jsonify({'error': 'File must have an extension'}), 400
        
        file_ext = filename.rsplit('.', 1)[1].lower()
        allowed_extensions = ['pdf', 'png', 'jpg', 'jpeg']
        
        if file_ext not in allowed_extensions:
            return jsonify({'error': f'File type not supported. Allowed: {", ".join(allowed_extensions)}'}), 400

        # Save file temporarily
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)

        try:
            # Extract text
            text, extraction_method = text_extractor.extract(file_path, file_ext)
            
            if not text.strip():
                return jsonify({
                    'error': 'Could not extract readable text from the document',
                    'extraction_method': extraction_method
                }), 400

            # Recognize entities
            entities = entity_recognizer.recognize(text)
            
            if not entities.get('companies'):
                return jsonify({
                    'error': 'Could not identify any companies or organizations in the document',
                    'extracted_text_preview': text[:500] + '...' if len(text) > 500 else text,
                    'entities_found': entities
                }), 400

            # Perform web search
            search_query = f'"{entities["companies"][0]}"'
            if entities.get('topics') and entities['topics']:
                search_query += f' "{entities["topics"][0]}"'
            
            search_results = verification_service.search_web(search_query)
            
            # Analyze the claim
            analysis = verification_service.analyze_claim(
                entities['companies'], 
                entities.get('topics', []), 
                search_results
            )

            return jsonify(analysis), 200

        finally:
            # Clean up uploaded file
            if os.path.exists(file_path):
                try:
                    os.remove(file_path)
                except Exception as cleanup_error:
                    logger.warning(f"Failed to cleanup file {file_path}: {cleanup_error}")

    except Exception as e:
        return handle_error(e, "Document verification")

@app.route('/student/check-collaboration', methods=['POST'])
def check_collaboration():
    """Check collaboration between two companies"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        company_a = data.get('company_a', '').strip()
        company_b = data.get('company_b', '').strip()

        if not all([company_a, company_b]):
            return jsonify({'error': 'Both company_a and company_b are required'}), 400

        companies = [company_a, company_b]
        topics = [f"collaboration between {company_a} and {company_b}"]
        
        # Create search query
        search_query = f'"{company_a}" "{company_b}" partnership OR collaboration OR joint venture'
        
        # Perform web search
        search_results = verification_service.search_web(search_query)
        
        # Analyze the collaboration
        analysis = verification_service.analyze_claim(companies, topics, search_results)
        
        return jsonify(analysis), 200
        
    except Exception as e:
        return handle_error(e, "Collaboration check")

@app.route('/student/top-claims', methods=['GET'])
def top_claims():
    """Get top verified claims"""
    try:
        claims = db.get_top_verified_claims()
        if claims:
            return jsonify([dict(row) for row in claims]), 200
        else:
            return jsonify([]), 200
    except Exception as e:
        return handle_error(e, "Fetching top claims")

@app.route('/student/report-claim', methods=['POST'])
def report_claim():
    """Report a suspicious claim"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        company_a = data.get('company_a', '').strip()
        company_b = data.get('company_b', '').strip() if data.get('company_b') else None
        description = data.get('description', '').strip()

        if not all([company_a, description]):
            return jsonify({'error': 'Company A and description are required'}), 400

        if len(description) < 10:
            return jsonify({'error': 'Description must be at least 10 characters long'}), 400

        result = db.add_reported_claim(company_a, company_b, description)
        if result:
            return jsonify({'message': 'Claim reported successfully. Thank you for contributing.'}), 201
        else:
            return jsonify({'error': 'Failed to report claim'}), 500
            
    except Exception as e:
        return handle_error(e, "Reporting claim")

# --- Organization Dashboard Endpoints ---
@app.route('/organization/<org_name>/stats', methods=['GET'])
def get_organization_stats(org_name):
    """Get organization statistics"""
    try:
        org = db.get_org_by_name(org_name)
        if not org:
            return jsonify({'error': 'Organization not found'}), 404
        
        stats = db.get_partnership_stats_by_org_id(org['id'])
        return jsonify(stats), 200
        
    except Exception as e:
        return handle_error(e, "Fetching organization stats")

@app.route('/organization/<org_name>/partnerships', methods=['GET'])
def get_org_partnerships(org_name):
    """Get all partnerships for a specific organization."""
    try:
        org = db.get_org_by_name(org_name)
        if not org:
            return jsonify({'error': 'Organization not found'}), 404
        
        partnerships = db.get_all_partnerships(org['id'])
        return jsonify([dict(row) for row in partnerships] if partnerships else []), 200
    except Exception as e:
        return handle_error(e, "Fetching organization partnerships")

@app.route('/organization/<org_name>/partnerships/<status>', methods=['GET'])
def get_org_partnerships_by_status(org_name, status):
    """Get partnerships by status for a specific organization."""
    try:
        org = db.get_org_by_name(org_name)
        if not org:
            return jsonify({'error': 'Organization not found'}), 404
        
        # Ensure status is capitalized for consistency with DB storage
        status_formatted = status.title()
        partnerships = db.get_partnerships_by_status(org['id'], status_formatted)
        return jsonify([dict(row) for row in partnerships] if partnerships else []), 200
    except Exception as e:
        return handle_error(e, "Fetching organization partnerships by status")

@app.route('/organization/<org_name>/partnership/<int:pid>', methods=['GET'])
def get_org_partnership_detail(org_name, pid):
    """Get details of a single partnership for an organization."""
    try:
        org = db.get_org_by_name(org_name)
        if not org:
            return jsonify({'error': 'Organization not found'}), 404
            
        partnership = db.get_partnership_by_id(pid)
        
        # Ensure the partnership belongs to the requested organization
        if partnership and partnership['org_id'] == org['id']:
            return jsonify(dict(partnership)), 200
        else:
            return jsonify({"error": "Partnership not found or does not belong to this organization"}), 404
    except Exception as e:
        return handle_error(e, "Fetching partnership detail")


@app.route('/organization/<org_name>/partnerships', methods=['POST'])
def submit_partnership(org_name):
    """Submit partnership for verification"""
    try:
        org = db.get_org_by_name(org_name)
        if not org:
            return jsonify({'error': 'Organization not found'}), 404
        
        if 'mou_document' not in request.files:
            return jsonify({'error': 'MOU document is required'}), 400
        
        partner_name = request.form.get('partner_name', '').strip()
        partnership_type = request.form.get('partnership_type', '').strip()
        
        if not all([partner_name, partnership_type]):
            return jsonify({'error': 'Partner name and partnership type are required'}), 400
        
        file = request.files['mou_document']
        if not file or not file.filename:
            return jsonify({'error': 'Invalid document file'}), 400
        
        # Validate file type
        allowed_extensions = ['pdf', 'png', 'jpg', 'jpeg', 'doc', 'docx'] # Added doc/docx
        filename = secure_filename(file.filename)
        
        if not filename or '.' not in filename:
            return jsonify({'error': 'Invalid filename'}), 400
        
        file_ext = filename.rsplit('.', 1)[1].lower()
        if file_ext not in allowed_extensions:
            return jsonify({'error': f'File type not supported. Allowed: {", ".join(allowed_extensions)}'}), 400
        
        # Create unique filename
        unique_filename = f"{org['id']}_{int(datetime.now().timestamp())}_{filename}"
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
        file.save(file_path)

        # Add partnership to database
        partnership_id = db.add_partnership(org['id'], partner_name, partnership_type, unique_filename)
        
        if partnership_id:
            return jsonify({
                'message': 'Partnership submitted for verification',
                'partnership_id': partnership_id
            }), 201
        else:
            # Clean up file if database insert failed
            if os.path.exists(file_path):
                os.remove(file_path)
            return jsonify({'error': 'Failed to save partnership'}), 500
            
    except Exception as e:
        return handle_error(e, "Partnership submission")

@app.route('/organization/credentials/issue', methods=['POST'])
def issue_credential():
    """Issue a verifiable credential"""
    try:
        org_name = request.form.get('org_name', '').strip()
        recipient_name = request.form.get('recipient_name', '').strip()
        course_name = request.form.get('course_name', '').strip()
        
        if not all([org_name, recipient_name, course_name]):
            return jsonify({'error': 'Organization name, recipient name, and course name are required'}), 400
        
        org = db.get_org_by_name(org_name)
        if not org:
            return jsonify({'error': 'Organization not found'}), 404

        if 'certificate_prototype' not in request.files:
            return jsonify({'error': 'Certificate file is required'}), 400

        file = request.files['certificate_prototype']
        if not file or not file.filename:
            return jsonify({'error': 'Invalid certificate file'}), 400
        
        # Validate file type (only PDF for certificates)
        filename = secure_filename(file.filename)
        if not filename or not filename.lower().endswith('.pdf'):
            return jsonify({'error': 'Certificate must be a PDF file'}), 400

        # Create unique filename for certificate
        unique_filename = f"cert_{org['id']}_{uuid.uuid4().hex[:8]}_{filename}"
        file_path = os.path.join(app.config['CERTIFICATE_FOLDER'], unique_filename)
        file.save(file_path)

        # Issue credential
        credential_id = db.issue_credential(org['id'], recipient_name, course_name, unique_filename)
        
        if credential_id:
            # Get the issued credential details
            issued_credential = db._execute(
                'SELECT credential_id FROM issued_credentials WHERE id = ?', 
                (credential_id,), 
                fetch='one'
            )
            
            if issued_credential:
                credential_details = db.get_credential_by_id(issued_credential['credential_id'])
                return jsonify({
                    'message': 'Credential issued successfully',
                    'credential': dict(credential_details) if credential_details else None
                }), 201
            else:
                return jsonify({'error': 'Failed to retrieve issued credential'}), 500
        else:
            # Clean up file if database insert failed
            if os.path.exists(file_path):
                os.remove(file_path)
            return jsonify({'error': 'Failed to issue credential'}), 500
            
    except Exception as e:
        return handle_error(e, "Credential issuance")

# --- Public/Shared Endpoints ---
@app.route('/search', methods=['GET'])
def search():
    """Search for verified claims"""
    try:
        query = request.args.get('q', '').strip()
        if not query:
            return jsonify({'error': 'Search query "q" parameter is required'}), 400
        
        if len(query) < 2:
            return jsonify({'error': 'Search query must be at least 2 characters long'}), 400
        
        results = db.search_claims(query)
        return jsonify([dict(row) for row in results] if results else []), 200
        
    except Exception as e:
        return handle_error(e, "Search")

@app.route('/credentials/verify/<credential_id>', methods=['GET'])
def verify_credential(credential_id):
    """Verify a credential by ID"""
    try:
        if not credential_id or not credential_id.startswith('EVC-'):
            return jsonify({'verified': False, 'error': 'Invalid credential ID format'}), 400
        
        credential = db.get_credential_by_id(credential_id)
        
        if credential:
            return jsonify({
                'verified': True,
                'details': dict(credential)
            }), 200
        else:
            return jsonify({
                'verified': False,
                'error': 'Credential ID not found'
            }), 404
            
    except Exception as e:
        logger.error(f"Credential verification failed: {e}")
        return jsonify({
            'verified': False,
            'error': 'Verification failed'
        }), 500

@app.route('/credentials/view/<path:filename>', methods=['GET'])
def view_certificate(filename):
    """View certificate file"""
    try:
        return send_from_directory(app.config['CERTIFICATE_FOLDER'], filename)
    except Exception as e:
        logger.error(f"Certificate viewing failed: {e}")
        return jsonify({'error': 'Certificate not found'}), 404

# --- Admin Endpoints ---
@app.route('/admin/partnerships/<int:partnership_id>/update_status', methods=['PUT'])
def update_partnership_status_admin(partnership_id):
    """Update partnership status (admin only)"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        new_status = data.get('status', '').strip()
        reason = data.get('reason', '').strip() if data.get('reason') else None
        
        if new_status not in ['Verified', 'Rejected']:
            return jsonify({'error': 'Status must be either "Verified" or "Rejected"'}), 400
        
        if new_status == 'Rejected' and not reason:
            return jsonify({'error': 'Rejection reason is required when rejecting a partnership'}), 400
        
        success = db.update_partnership_status(partnership_id, new_status, reason)
        
        if success:
            return jsonify({'message': f'Partnership status updated to {new_status}'}), 200
        else:
            return jsonify({'error': 'Failed to update partnership status'}), 500
            
    except Exception as e:
        return handle_error(e, "Partnership status update")

# --- Simple badge info endpoint (from app2.py) ---
@app.route('/api/badge/<partner_1>/<partner_2>', methods=['GET'])
def badge_info(partner_1, partner_2):
    """Dynamically generate badge info for given partners"""
    badge = {
        "issuer": "EdVerify Trust Network",
        "partners": [partner_1, partner_2],
        "issued_on": datetime.utcnow().strftime("%b %d, %Y"),
        "credential_id": "EV-" + uuid.uuid4().hex[:10].upper(),
        "valid_until": "Does not expire"
    }
    return jsonify(badge)

# --- Error Handlers ---
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(405)
def method_not_allowed(error):
    return jsonify({'error': 'Method not allowed'}), 405

@app.errorhandler(413)
def request_entity_too_large(error):
    return jsonify({'error': 'File too large. Maximum size is 16MB'}), 413

@app.errorhandler(500)
def internal_server_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    logger.info("Starting EdVerify Flask application...")
    logger.info(f"OCR Available: {OCR_AVAILABLE}")
    logger.info(f"NLP Available: {NLP_AVAILABLE}")
    logger.info(f"AI Available: {client is not None}")
    logger.info(f"Search Available: {SERPAPI_AVAILABLE and SERP_API_KEY is not None}")
    
    app.run(debug=True, host='0.0.0.0', port=5000)






















