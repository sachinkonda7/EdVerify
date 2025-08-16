// "use client";
// import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
// import { Shield, User, LogOut, Search, Upload, Flag, Building, GraduationCap, CheckCircle, XCircle, Hourglass, SearchCheck, Menu, X, LayoutDashboard, Settings } from 'lucide-react';
// import { motion } from 'framer-motion';

// // --- Helper Types & Context ---
// interface User {
//   id: number;
//   email: string;
//   role: 'student' | 'organization';
//   org_name?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   login: (userData: User) => void;
//   logout: () => void;
// }

// const AuthContext = createContext<AuthContextType | null>(null);

// const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error("useAuth must be used within an AuthProvider");
//   }
//   return context;
// };

// const AuthProvider = ({ children }: { children: React.ReactNode }) => {
//   const [user, setUser] = useState<User | null>(null);

//   useEffect(() => {
//     const storedUser = sessionStorage.getItem('user');
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//     }
//   }, []);

//   const login = (userData: User) => {
//     setUser(userData);
//     sessionStorage.setItem('user', JSON.stringify(userData));
//   };

//   const logout = () => {
//     setUser(null);
//     sessionStorage.removeItem('user');
//   };

//   return (
//     <AuthContext.Provider value={{ user, login, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };


// // --- API Service (Live) ---
// const API_URL = 'http://127.0.0.1:5000';

// const handleResponse = async (response: Response) => {
//     if (!response.ok) {
//         try {
//             const errorData = await response.json();
//             throw new Error(errorData.error || `Server error: ${response.status}`);
//         } catch (e) {
//             throw new Error(`Network response was not ok: ${response.status} ${response.statusText}`);
//         }
//     }
//     return response.json();
// };

// const api = {
//   login: async (credentials: any) => {
//     const response = await fetch(`${API_URL}/login`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(credentials),
//     });
//     return handleResponse(response);
//   },
//   signup: async (data: any) => {
//     const response = await fetch(`${API_URL}/signup`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   verifyCollaboration: async (data: any) => {
//     const response = await fetch(`${API_URL}/student/check-collaboration`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   verifyDocument: async (formData: FormData) => {
//     const response = await fetch(`${API_URL}/student/verify-document`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   getTopClaims: async () => {
//     const response = await fetch(`${API_URL}/student/top-claims`);
//     return handleResponse(response);
//   },
//   reportClaim: async (data: any) => {
//      const response = await fetch(`${API_URL}/student/report-claim`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   getOrgStats: async (orgName: string) => {
//     const response = await fetch(`${API_URL}/organization/${orgName}/stats`);
//     return handleResponse(response);
//   },
//   submitPartnership: async (orgName: string, formData: FormData) => {
//     const response = await fetch(`${API_URL}/organization/${orgName}/partnerships`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   issueCredential: async (formData: FormData) => {
//     const response = await fetch(`${API_URL}/organization/credentials/issue`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   }
// };


// // --- Components ---

// const Navbar = ({ activeSection, setView, openLoginModal, openSignupModal, openReportModal }: { activeSection: string, setView: (view: string) => void, openLoginModal: () => void, openSignupModal: () => void, openReportModal: () => void }) => {
//   const { user, logout } = useAuth();
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [isProfileOpen, setIsProfileOpen] = useState(false);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const profileRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const handleScroll = () => setIsScrolled(window.scrollY > 10);
//     const handleClickOutside = (event: MouseEvent) => {
//       if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
//         setIsProfileOpen(false);
//       }
//     };

//     window.addEventListener('scroll', handleScroll);
//     document.addEventListener('mousedown', handleClickOutside);

//     return () => {
//       window.removeEventListener('scroll', handleScroll);
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, []);

//   const handleLogout = () => {
//     logout();
//     setView('landing');
//     setIsProfileOpen(false);
//   };
  
//   const scrollToSection = (sectionId: string) => {
//     const section = document.getElementById(sectionId);
//     if (section) {
//         section.scrollIntoView({ behavior: 'smooth' });
//     }
//   };

//   const handleNavClick = (id: string) => {
//     if (id === 'report') {
//         openReportModal();
//     } else {
//         setView('landing');
//         setTimeout(() => scrollToSection(id), 0);
//     }
//     setIsMenuOpen(false);
//   };

//   const navLinks = [
//     { id: 'home', label: 'Home' },
//     { id: 'about', label: 'About' },
//     { id: 'report', label: 'Report' },
//     { id: 'contact', label: 'Contact' },
//   ];

//   const NavLink = ({ id, label }: { id: string, label: string }) => (
//     <a
//       href={`#${id}`}
//       onClick={(e) => {
//         e.preventDefault();
//         handleNavClick(id);
//       }}
//       className={`relative px-4 py-2 rounded-full text-lg md:text-base transition-colors duration-300 z-10 ${
//           activeSection === id ? 'text-white' : 'text-gray-300 hover:text-white'
//       }`}
//     >
//       {label}
//       {activeSection === id && (
//         <motion.span
//             layoutId="bubble"
//             className="absolute inset-0 bg-white/10 border border-white/20 rounded-full -z-10"
//             transition={{ type: "spring", stiffness: 300, damping: 25 }}
//         />
//       )}
//     </a>
//   );

//   return (
//     <>
//       <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/30 shadow-2xl backdrop-blur-2xl border-b border-white/20' : 'bg-transparent'}`}>
//         <div className="container mx-auto px-4 h-20 flex justify-between items-center">
//           <a href="#home" onClick={(e) => {e.preventDefault(); handleNavClick('home')}} className="flex items-center text-white text-xl font-bold">
//             <Shield className="mr-2 text-yellow-400" />
//             EdVerify
//           </a>
//           <div className="hidden md:flex items-center space-x-2 relative">
//             {navLinks.map(link => <NavLink key={link.id} {...link} />)}
//           </div>
//           <div className="hidden md:flex items-center">
//             {user ? (
//               <div className="relative" ref={profileRef}>
//                 <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center text-gray-300 hover:text-white transition-colors">
//                    Hi, {user.org_name || user.email.split('@')[0]}
//                    <User className="ml-2 h-5 w-5"/>
//                 </button>
//                 {isProfileOpen && (
//                     <div className="absolute right-0 mt-2 w-48 bg-gray-800/90 backdrop-blur-lg border border-gray-700 rounded-lg shadow-lg py-1">
//                         <a href="#" onClick={() => {setView(user.role); setIsProfileOpen(false);}} className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
//                             <LayoutDashboard className="mr-2 h-4 w-4"/> Dashboard
//                         </a>
//                         <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
//                             <Settings className="mr-2 h-4 w-4"/> Settings
//                         </a>
//                         <div className="border-t border-gray-700 my-1"></div>
//                         <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-sm text-red-400 hover:bg-gray-700">
//                            <LogOut className="mr-2 h-4 w-4" /> Logout
//                         </button>
//                     </div>
//                 )}
//               </div>
//             ) : (
//               <div className="space-x-2">
//                    <button onClick={openLoginModal} className="bg-transparent border border-gray-400 text-gray-300 hover:bg-gray-800 hover:border-gray-700 px-4 py-2 rounded-lg transition-colors">Login</button>
//                    <button onClick={openSignupModal} className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-4 py-2 rounded-lg transition-transform hover:scale-105">Sign Up</button>
//               </div>
//             )}
//           </div>
//           <div className="md:hidden">
//             <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white">
//               {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
//             </button>
//           </div>
//         </div>
//       </nav>
      
//       <div className={`md:hidden fixed inset-0 bg-gray-900 bg-opacity-95 z-40 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out`}>
//           <div className="flex flex-col items-center justify-center h-full space-y-8">
//             {navLinks.map(link => <NavLink key={link.id} {...link} />)}
//           </div>
//       </div>
//     </>
//   );
// };

// const HomePage = ({ setView }: { setView: (view: string) => void }) => {
//     const sentenceVariants = {
//         hidden: { opacity: 1 },
//         visible: {
//             opacity: 1,
//             transition: {
//                 staggerChildren: 0.08,
//             },
//         },
//     };

//     const blurLetterVariants = {
//         hidden: { opacity: 0, filter: "blur(8px)" },
//         visible: { opacity: 1, filter: "blur(0px)", transition: { duration: 0.6 } },
//     };

//     const crispLetterVariants = {
//         hidden: { opacity: 0, y: 20 },
//         visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
//     };

//     const line1 = "Stop Guessing.";
//     const line2 = "Start Verifying.";

//     const studentTimeline = [
//         { icon: <Search/>, title: "Search Claim", description: "Look up any internship, course, or partnership." },
//         { icon: <Shield/>, title: "Get Trust Score", description: "Receive an AI-powered score based on verified data." },
//         { icon: <CheckCircle/>, title: "Decide with Confidence", description: "Make career choices based on facts, not fiction." }
//     ];

//     const orgTimeline = [
//         { icon: <Upload/>, title: "Submit Partnership", description: "Upload your MOUs and collaboration documents." },
//         { icon: <Hourglass/>, title: "Get Verified", description: "Our system analyzes and verifies your claims." },
//         { icon: <Building/>, title: "Build Reputation", description: "Showcase your authenticity and attract top talent." }
//     ];

//     const timelineContainerVariants = {
//         hidden: { opacity: 0 },
//         visible: {
//             opacity: 1,
//             transition: { staggerChildren: 0.3 }
//         }
//     };

//     const timelineItemVariants = {
//         hidden: { opacity: 0, x: -20 },
//         visible: { opacity: 1, x: 0, transition: { duration: 0.5 } }
//     };

//     const Timeline = ({ title, items, iconColor }: { title: string, items: any[], iconColor: string }) => (
//         <motion.div variants={timelineContainerVariants}>
//             <h3 className="text-3xl font-bold text-white mb-8 flex items-center">
//                 {title === "Student Flow" ? <GraduationCap className={`mr-3 ${iconColor}`} /> : <Building className={`mr-3 ${iconColor}`} />}
//                 {title}
//             </h3>
//             <div className="relative">
//                 <div className={`absolute left-6 top-0 w-0.5 h-full ${iconColor.replace('text-', 'bg-')} opacity-30`}></div>
//                 {items.map((item, index) => (
//                     <motion.div key={index} variants={timelineItemVariants} className="flex items-start mb-8 relative">
//                         <div className={`z-10 w-12 h-12 rounded-full border-2 ${iconColor.replace('text-', 'border-')} flex items-center justify-center bg-gray-900`}>
//                             {React.cloneElement(item.icon, { className: iconColor })}
//                         </div>
//                         <div className="ml-6">
//                             <h4 className="font-bold text-white text-lg">{item.title}</h4>
//                             <p className="text-gray-400">{item.description}</p>
//                         </div>
//                     </motion.div>
//                 ))}
//             </div>
//         </motion.div>
//     );

//     return (
//         <div id="home" className="pt-20">
//           <header className="text-white text-center p-5 py-20" style={{ background: 'linear-gradient(135deg, rgba(26, 34, 56, 0.8), rgba(18, 24, 40, 0.9))' }}>
//             <motion.h1 
//                 className="text-5xl font-bold mb-2"
//                 variants={sentenceVariants}
//                 initial="hidden"
//                 animate="visible"
//             >
//                 {line1.split("").map((char, index) => (
//                     <motion.span key={char + "-" + index} variants={blurLetterVariants}>
//                         {char}
//                     </motion.span>
//                 ))}
//             </motion.h1>
//              <motion.h1 
//                 className="text-5xl font-bold"
//                 variants={sentenceVariants}
//                 initial="hidden"
//                 animate="visible"
//             >
//                 {line2.split("").map((char, index) => (
//                     <motion.span key={char + "-" + index} variants={crispLetterVariants}>
//                         {char}
//                     </motion.span>
//                 ))}
//             </motion.h1>
//             <p className="text-xl mt-4 text-gray-300">Know the truth behind every internship, certificate, or edtech claim.</p>
//             <div className="mt-8 space-x-4">
//               <button onClick={() => setView('student')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
//                 I'm a Student
//               </button>
//               <button onClick={() => setView('organization')} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
//                 I'm an Organization
//               </button>
//             </div>
//           </header>
//           <motion.section 
//             className="py-20"
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.3 }}
//           >
//             <div className="container mx-auto px-4">
//               <h2 className="text-4xl font-bold text-center mb-16 text-white">How It Works</h2>
//               <div className="grid md:grid-cols-2 gap-16">
//                 <Timeline title="Student Flow" items={studentTimeline} iconColor="text-blue-400" />
//                 <Timeline title="Organization Flow" items={orgTimeline} iconColor="text-green-400" />
//               </div>
//             </div>
//           </motion.section>
//         </div>
//     )
// };

// const AboutPage = () => {
//     const sectionVariants = {
//         hidden: { opacity: 0 },
//         visible: {
//             opacity: 1,
//             transition: {
//                 staggerChildren: 0.3,
//             },
//         },
//     };

//     const textVariants = {
//         hidden: { opacity: 0, y: 20 },
//         visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
//     };

//     const circleVariants = {
//         hidden: { opacity: 0, scale: 0.95 },
//         visible: { opacity: 1, scale: 1, transition: { duration: 0.6 } },
//     };

//     const quoteBarVariants = {
//         hidden: { scaleY: 0, originY: 0 },
//         visible: { scaleY: 1, transition: { duration: 0.5, delay: 0.5 } },
//     };

//     const quoteTextVariants = {
//         hidden: { opacity: 0 },
//         visible: { opacity: 1, transition: { duration: 0.5, delay: 1 } },
//     };
    
//     return (
//         <motion.div 
//             id="about" 
//             className="container mx-auto px-4 py-16 pt-28 text-center"
//             variants={sectionVariants}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.5 }}
//         >
//           <h2 className="text-4xl font-bold text-center mb-12 text-white relative inline-block">
//             About Us
//             <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
//           </h2>
//           <div className="grid md:grid-cols-2 gap-16 items-center text-left mt-16">
//             <motion.div variants={textVariants}>
//               <h3 className="text-3xl font-bold text-white mb-4 tracking-wide">Our Mission</h3>
//               <p className="text-gray-300 mb-12 text-lg">
//                 To build a transparent and trustworthy educational ecosystem by eradicating
//                 misinformation and empowering students and organizations with verifiable data. We
//                 believe every career decision should be made with clarity and confidence.
//               </p>
//               <div className="relative">
//                 <motion.div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" variants={quoteBarVariants}></motion.div>
//                 <motion.div variants={quoteTextVariants}>
//                     <p className="text-gray-400 italic text-lg pl-6">
//                         "Trust is the foundation of progress. We're just laying the bricks."
//                     </p>
//                     <p className="text-gray-500 mt-2 pl-6">— The EdVerify Founders</p>
//                 </motion.div>
//               </div>
//             </motion.div>
//             <motion.div variants={circleVariants} className="flex justify-center items-center">
//                 <div className="w-80 h-80 bg-gray-800/50 border border-blue-500/30 rounded-full flex flex-col justify-center items-center">
//                     <motion.div
//                         animate={{ scale: [1, 1.05, 1] }}
//                         transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
//                     >
//                         <Shield className="text-yellow-400 w-24 h-24" />
//                     </motion.div>
//                     <span className="text-5xl font-bold text-white mt-4">EdVerify</span>
//                 </div>
//             </motion.div>
//           </div>
//         </motion.div>
//     );
// };

// const ContactPage = () => {
//     const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       alert("Thank you for your message! We will get back to you soon.");
//       e.currentTarget.reset();
//     };
//     return (
//       <div id="contact" className="min-h-screen flex flex-col justify-center items-center px-4 py-16">
//         <div className="w-full max-w-2xl text-center">
//             <h2 className="text-4xl font-bold mb-12 text-white relative inline-block">
//                 Get In Touch
//                 <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
//             </h2>
//             <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mt-12 text-left">
//               <form onSubmit={handleSubmit}>
//                 <div className="mb-4">
//                   <label htmlFor="name" className="block text-gray-300 mb-2">Your Name</label>
//                   <input type="text" id="name" name="name" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
//                 </div>
//                 <div className="mb-4">
//                   <label htmlFor="email" className="block text-gray-300 mb-2">Your Email</label>
//                   <input type="email" id="email" name="email" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
//                 </div>
//                 <div className="mb-6">
//                   <label htmlFor="message" className="block text-gray-300 mb-2">Message (Partnership Inquiry, Bug Report, etc.)</label>
//                   <textarea id="message" name="message" rows={5} required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
//                 </div>
//                 <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105">
//                   Send Message
//                 </button>
//               </form>
//             </div>
//         </div>
//       </div>
//     );
// };

// const StudentDashboard = ({ openReportModal }: { openReportModal: () => void }) => {
//     const [results, setResults] = useState<any>(null);
//     const [topClaims, setTopClaims] = useState<any[]>([]);
//     const [isLoading, setIsLoading] = useState(false);

//     useEffect(() => {
//         const fetchTopClaims = async () => {
//             try {
//                 const claims = await api.getTopClaims();
//                 setTopClaims(claims);
//             } catch (error) {
//                 console.error("Failed to fetch top claims", error);
//             }
//         };
//         fetchTopClaims();
//     }, []);

//     const handleCollaborationSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setResults(null);
//         const formData = new FormData(e.currentTarget);
//         const data = {
//             company_a: formData.get('companyA'),
//             company_b: formData.get('companyB'),
//         };
//         try {
//             const res = await api.verifyCollaboration(data);
//             setResults(res);
//         } catch (error) {
//             console.error(error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     const handleDocumentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setResults(null);
//         const formData = new FormData(e.currentTarget);
//         try {
//             const res = await api.verifyDocument(formData);
//             setResults(res);
//         } catch (error) {
//             console.error(error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//   return (
//     <div className="container mx-auto px-4 py-16 pt-28">
//       <h2 className="text-4xl font-bold text-center mb-12 text-white">Student Dashboard</h2>
//       <div className="grid md:grid-cols-2 gap-8">
//         <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//           <h4 className="text-2xl font-bold text-white mb-4">Verify a Collaboration Claim</h4>
//           <form onSubmit={handleCollaborationSubmit}>
//             <input type="text" name="companyA" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 1 (e.g., Google)" required />
//             <input type="text" name="companyB" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 2 (e.g., Stanford)" required />
//             <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
//               <Search className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Collaboration'}
//             </button>
//           </form>
//         </div>
//         <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//           <h4 className="text-2xl font-bold text-white mb-4">Verify a Document</h4>
//           <form onSubmit={handleDocumentSubmit}>
//             <input type="file" name="document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" accept=".pdf,.png,.jpg,.jpeg" required />
//             <button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
//               <Upload className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Document'}
//             </button>
//           </form>
//         </div>
//       </div>

//       {results && (
//         <div className="mt-12 pt-8 border-t border-gray-700">
//           <h3 className="text-3xl font-bold text-center mb-8 text-white">Verification Result</h3>
//           <div className="grid md:grid-cols-3 gap-8">
//             <div className="flex flex-col items-center justify-center">
//               <h4 className="text-xl font-bold text-white mb-4">Trust Score</h4>
//               <div className="relative w-40 h-40">
//                 <svg className="w-full h-full" viewBox="0 0 36 36">
//                   <path className="text-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3"></path>
//                   <path className="text-green-500" strokeDasharray={`${results.trust_score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
//                 </svg>
//                 <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-yellow-400">{results.trust_score}</div>
//               </div>
//             </div>
//             <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//               <h4 className="text-2xl font-bold text-white mb-4">AI Summary & Breakdown</h4>
//               <p className="text-gray-300 mb-4">{results.summary}</p>
//               <div className="space-y-4 mb-6">
//                 {results.score_partitions.map((p: any, i: number) => (
//                   <div key={i}>
//                     <div className="flex justify-between items-center mb-1">
//                       <strong className="text-white">{p.name}</strong>
//                       <span className="text-gray-400">{p.weight}%</span>
//                     </div>
//                     <div className="w-full bg-gray-700 rounded-full h-2.5">
//                       <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${p.weight}%` }}></div>
//                     </div>
//                      <small className="text-gray-500">{p.details}</small>
//                   </div>
//                 ))}
//               </div>
//                <h5 className="text-lg font-bold mt-4 text-white">Sources Used</h5>
//                 <ul className="list-disc list-inside text-blue-400 mt-2">
//                     {results.sources_used.map((url: string, i: number) => (
//                         <li key={i}><a href={url} target="_blank" rel="noopener noreferrer" className="hover:underline break-all">{url}</a></li>
//                     ))}
//                 </ul>
//             </div>
//           </div>
//         </div>
//       )}

//       <div className="grid md:grid-cols-3 gap-8 mt-16">
//         <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//             <h4 className="text-2xl font-bold text-white mb-4">Top 10 Verified Claims</h4>
//             <ul className="space-y-3">
//                 {topClaims.map((claim, i) => (
//                     <li key={i} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-lg">
//                         <span className="text-white">{claim.claim_title} & {claim.issuing_org}</span>
//                         <span className="bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{claim.trust_score}</span>
//                     </li>
//                 ))}
//             </ul>
//         </div>
//         <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
//             <h5 className="text-xl font-bold text-white mb-4">Found a suspicious claim?</h5>
//             <button onClick={openReportModal} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center">
//                 <Flag className="mr-2" /> Report It
//             </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// const OrganizationDashboard = () => {
//     const { user } = useAuth();
//     const [stats, setStats] = useState<any>(null);
//     const [credentialResult, setCredentialResult] = useState<any>(null);
//     const [isLoading, setIsLoading] = useState({ partnership: false, credential: false });

//     useEffect(() => {
//         if (user?.role === 'organization' && user.org_name) {
//             const fetchStats = async () => {
//                 try {
//                     const data = await api.getOrgStats(user.org_name!);
//                     setStats(data);
//                 } catch (error) {
//                     console.error("Failed to fetch org stats", error);
//                     alert((error as Error).message);
//                 }
//             };
//             fetchStats();
//         }
//     }, [user]);

//     if (!user || user.role !== 'organization') {
//         return (
//             <div className="container mx-auto px-4 py-16 pt-28 text-center">
//                 <p className="text-2xl text-white">Please log in as an organization to access this dashboard.</p>
//             </div>
//         );
//     }

//     const handlePartnershipSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(prev => ({ ...prev, partnership: true }));
//         const formData = new FormData(e.currentTarget);
//         try {
//             const data = await api.submitPartnership(user.org_name!, formData);
//             alert(data.message);
//             // Optionally refresh stats or show a success message
//         } catch (error) {
//             console.error(error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(prev => ({ ...prev, partnership: false }));
//         }
//     };

//     const handleCredentialSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(prev => ({ ...prev, credential: true }));
//         const formData = new FormData(e.currentTarget);
//         formData.append('org_name', user.org_name || '');
//         try {
//             const res = await api.issueCredential(formData);
//             setCredentialResult(res.credential);
//             alert(res.message);
//         } catch (error) {
//             console.error(error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(prev => ({ ...prev, credential: false }));
//         }
//     };
    
//     const StatCard = ({ icon, title, value, colorClass }: { icon: React.ReactNode, title: string, value: number, colorClass: string }) => (
//         <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-center">
//             <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 ${colorClass}`}>
//                 {icon}
//             </div>
//             <p className="text-4xl font-bold text-white">{value}</p>
//             <h5 className="text-lg text-gray-400">{title}</h5>
//         </div>
//     );

//     return (
//         <div className="container mx-auto px-4 py-16 pt-28">
//             <h2 className="text-4xl font-bold text-center mb-4 text-white">{user.org_name} Dashboard</h2>
//             {stats && (
//                 <div className="grid md:grid-cols-4 gap-8 mb-12">
//                    <StatCard icon={<CheckCircle className="text-white"/>} title="Verified" value={stats.verified} colorClass="bg-green-500/50" />
//                    <StatCard icon={<Hourglass className="text-white"/>} title="Pending" value={stats.pending} colorClass="bg-yellow-500/50" />
//                    <StatCard icon={<XCircle className="text-white"/>} title="Rejected" value={stats.rejected} colorClass="bg-red-500/50" />
//                    <StatCard icon={<SearchCheck className="text-white"/>} title="Total Queries" value={stats.trust_score_queries} colorClass="bg-blue-500/50" />
//                 </div>
//             )}
//             <div className="grid md:grid-cols-2 gap-8">
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Submit New Partnership</h4>
//                     <form onSubmit={handlePartnershipSubmit}>
//                          <input type="text" name="partner_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Partner Company/Institute Name" required />
//                          <select name="partnership_type" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" required>
//                             <option value="">Select Partnership Type...</option>
//                             <option>Internship</option>
//                             <option>Certification Program</option>
//                             <option>Joint Research</option>
//                          </select>
//                          <label className="text-gray-400 mb-2 block">Proof Document (PDF, JPG)</label>
//                          <input type="file" name="mou_document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" required />
//                          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.partnership}>
//                             {isLoading.partnership ? 'Submitting...' : 'Submit for Verification'}
//                          </button>
//                     </form>
//                 </div>
//                  <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Issue a Verifiable Credential</h4>
//                     <form onSubmit={handleCredentialSubmit}>
//                         <input type="text" name="recipient_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Recipient's Full Name" required />
//                         <input type="text" name="course_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Course or Certificate Title" required />
//                         <label className="text-gray-400 mb-2 block">Certificate File (PDF)</label>
//                         <input type="file" name="certificate_prototype" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" accept=".pdf" required />
//                         <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.credential}>
//                             {isLoading.credential ? 'Issuing...' : 'Issue Credential'}
//                         </button>
//                     </form>
//                 </div>
//             </div>
//             {credentialResult && (
//                 <div className="mt-8 bg-green-900/50 border border-green-700 text-white p-6 rounded-lg">
//                     <h4 className="text-xl font-bold">Credential Issued!</h4>
//                     <p><strong>Recipient:</strong> {credentialResult.recipient_name}</p>
//                     <p><strong>Course:</strong> {credentialResult.course_name}</p>
//                     <p><strong>Credential ID:</strong> <code className="bg-gray-700 p-1 rounded">{credentialResult.credential_id}</code></p>
//                     <a href={`${API_URL}/credentials/verify/${credentialResult.credential_id}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Share Verification Link</a>
//                 </div>
//             )}
//         </div>
//     );
// };

// const Modal = ({ isOpen, onClose, children, title }: { isOpen: boolean, onClose: () => void, children: React.ReactNode, title: string }) => {
//     if (!isOpen) return null;

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
//             <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-md m-4 border border-gray-700">
//                 <div className="flex justify-between items-center mb-4">
//                     <h2 className="text-2xl font-bold text-white">{title}</h2>
//                     <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
//                 </div>
//                 {children}
//             </div>
//         </div>
//     );
// };

// function AppContent() {
//   const [view, setView] = useState('landing');
//   const [activeSection, setActiveSection] = useState('home');
//   const [isLoginModalOpen, setLoginModalOpen] = useState(false);
//   const [isSignupModalOpen, setSignupModalOpen] = useState(false);
//   const [isReportModalOpen, setReportModalOpen] = useState(false);
//   const { login } = useAuth();
  
//    useEffect(() => {
//     if (view !== 'landing') {
//       setActiveSection(''); 
//       return;
//     }

//     const observer = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((entry) => {
//           if (entry.isIntersecting) {
//             setActiveSection(entry.target.id);
//           }
//         });
//       },
//       { rootMargin: '-40% 0px -60% 0px' }
//     );

//     const sections = document.querySelectorAll('#home, #about, #contact');
//     sections.forEach((section) => observer.observe(section));

//     return () => sections.forEach((section) => observer.unobserve(section));
//   }, [view]);

//   const renderContent = () => {
//     switch (view) {
//       case 'student':
//         return <StudentDashboard openReportModal={() => setReportModalOpen(true)} />;
//       case 'organization':
//         return <OrganizationDashboard />;
//       default:
//         return (
//           <>
//             <HomePage setView={setView} />
//             <AboutPage />
//             <ContactPage />
//           </>
//         );
//     }
//   };

//   const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const credentials = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.login(credentials);
//           login(data.user);
//           setLoginModalOpen(false);
//       } catch (error) {
//           alert((error as Error).message);
//       }
//   };

//   const handleSignupSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const signupData = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.signup(signupData);
//           alert(data.message);
//           setSignupModalOpen(false);
//       } catch (error) {
//           alert((error as Error).message);
//       }
//   };

//   const handleReportSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const reportData = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.reportClaim(reportData);
//           alert(data.message);
//           setReportModalOpen(false);
//       } catch (error) {
//           alert((error as Error).message);
//       }
//   };

//   return (
//       <div className="bg-gray-900 min-h-screen text-white font-sans">
//         <Navbar activeSection={activeSection} setView={setView} openLoginModal={() => setLoginModalOpen(true)} openSignupModal={() => setSignupModalOpen(true)} openReportModal={() => setReportModalOpen(true)} />
//         <main>
//           {renderContent()}
//         </main>

//         <Modal isOpen={isLoginModalOpen} onClose={() => setLoginModalOpen(false)} title="Login">
//             <form onSubmit={handleLoginSubmit}>
//                 <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">Login</button>
//             </form>
//         </Modal>

//         <Modal isOpen={isSignupModalOpen} onClose={() => setSignupModalOpen(false)} title="Sign Up">
//             <form onSubmit={handleSignupSubmit}>
//                 <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <select name="role" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4">
//                     <option value="">I am a...</option>
//                     <option value="student">Student</option>
//                     <option value="organization">Organization</option>
//                 </select>
//                 <input name="org_name" type="text" placeholder="Organization Name (if applicable)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 rounded-lg">Sign Up</button>
//             </form>
//         </Modal>

//         <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} title="Report Suspicious Claim">
//             <form onSubmit={handleReportSubmit}>
//                 <input name="company_a" type="text" placeholder="Company / Institute 1" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="company_b" type="text" placeholder="Company / Institute 2 (Optional)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <textarea name="description" placeholder="Why do you suspect this claim?" required rows={4} className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4"></textarea>
//                 <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg">Submit Report</button>
//             </form>
//         </Modal>

//       </div>
//   );
// }


// // --- Main App Component ---
// export default function App() {
//   return (
//     <AuthProvider>
//       <AppContent />
//     </AuthProvider>
//   );
// }



// ADDED SEARCH COURSE BUTTON

















// "use client";
// import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
// import { Shield, User, LogOut, Search, Upload, Flag, Building, GraduationCap, CheckCircle, XCircle, Hourglass, SearchCheck, Menu, X, LayoutDashboard, Settings } from 'lucide-react';
// import { motion } from 'framer-motion';

// // --- Helper Types & Context ---
// interface User {
//   id: number;
//   email: string;
//   role: 'student' | 'organization';
//   org_name?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   login: (userData: User) => void;
//   logout: () => void;
// }

// const AuthContext = createContext<AuthContextType | null>(null);

// const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error("useAuth must be used within an AuthProvider");
//   }
//   return context;
// };

// const AuthProvider = ({ children }: { children: React.ReactNode }) => {
//   const [user, setUser] = useState<User | null>(null);

//   useEffect(() => {
//     const storedUser = sessionStorage.getItem('user');
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//     }
//   }, []);

//   const login = (userData: User) => {
//     setUser(userData);
//     sessionStorage.setItem('user', JSON.stringify(userData));
//   };

//   const logout = () => {
//     setUser(null);
//     sessionStorage.removeItem('user');
//   };

//   return (
//     <AuthContext.Provider value={{ user, login, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };


// // --- API Service (Live) ---
// const API_URL = 'http://127.0.0.1:5000';

// const handleResponse = async (response: Response) => {
//     if (!response.ok) {
//         let errorDetails = `Server error: ${response.status} ${response.statusText}`;
//         try {
//             // Attempt to parse JSON error from server response
//             const errorData = await response.json();
//             errorDetails = errorData.error || errorDetails;
//         } catch (e) {
//             // If JSON parsing fails, it means the server didn't send a JSON error or no body
//             console.error("Failed to parse error response JSON or no response body:", e);
//         }
//         throw new Error(errorDetails);
//     }
//     return response.json();
// };

// const api = {
//   login: async (credentials: any) => {
//     const response = await fetch(`${API_URL}/login`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(credentials),
//     });
//     return handleResponse(response);
//   },
//   signup: async (data: any) => {
//     const response = await fetch(`${API_URL}/signup`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   verifyCollaboration: async (data: any) => {
//     const response = await fetch(`${API_URL}/student/check-collaboration`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   verifyDocument: async (formData: FormData) => {
//     const response = await fetch(`${API_URL}/student/verify-document`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   getTopClaims: async () => {
//     const response = await fetch(`${API_URL}/student/top-claims`);
//     return handleResponse(response);
//   },
//   reportClaim: async (data: any) => {
//       const response = await fetch(`${API_URL}/student/report-claim`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   getOrgStats: async (orgName: string) => {
//     const response = await fetch(`${API_URL}/organization/${orgName}/stats`);
//     return handleResponse(response);
//   },
//   submitPartnership: async (orgName: string, formData: FormData) => {
//     const response = await fetch(`${API_URL}/organization/${orgName}/partnerships`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   issueCredential: async (formData: FormData) => {
//     const response = await fetch(`${API_URL}/organization/credentials/issue`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   // Removed searchCourses from here as it's now static on the frontend.
//   // If you later decide to use a backend for dynamic search, re-add it here.
// };


// // --- Components ---

// const Navbar = ({ activeSection, setView, openLoginModal, openSignupModal, openReportModal }: { activeSection: string, setView: (view: string) => void, openLoginModal: () => void, openSignupModal: () => void, openReportModal: () => void }) => {
//   const { user, logout } = useAuth();
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [isProfileOpen, setIsProfileOpen] = useState(false);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const profileRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const handleScroll = () => setIsScrolled(window.scrollY > 10);
//     const handleClickOutside = (event: MouseEvent) => {
//       if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
//         setIsProfileOpen(false);
//       }
//     };

//     window.addEventListener('scroll', handleScroll);
//     document.addEventListener('mousedown', handleClickOutside);

//     return () => {
//       window.removeEventListener('scroll', handleScroll);
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, []);

//   const handleLogout = () => {
//     logout();
//     setView('landing');
//     setIsProfileOpen(false);
//   };
  
//   const scrollToSection = (sectionId: string) => {
//     const section = document.getElementById(sectionId);
//     if (section) {
//         section.scrollIntoView({ behavior: 'smooth' });
//     }
//   };

//   const handleNavClick = (id: string) => {
//     if (id === 'report') {
//         openReportModal();
//     } else {
//         setView('landing');
//         setTimeout(() => scrollToSection(id), 0);
//     }
//     setIsMenuOpen(false);
//   };

//   const navLinks = [
//     { id: 'home', label: 'Home' },
//     { id: 'about', label: 'About' },
//     { id: 'report', label: 'Report' },
//     { id: 'contact', label: 'Contact' },
//   ];

//   const NavLink = ({ id, label }: { id: string, label: string }) => (
//     <a
//       href={`#${id}`}
//       onClick={(e) => {
//         e.preventDefault();
//         handleNavClick(id);
//       }}
//       className={`relative px-4 py-2 rounded-full text-lg md:text-base transition-colors duration-300 z-10 ${
//           activeSection === id ? 'text-white' : 'text-gray-300 hover:text-white'
//       }`}
//     >
//       {label}
//       {activeSection === id && (
//         <motion.span
//             layoutId="bubble"
//             className="absolute inset-0 bg-white/10 border border-white/20 rounded-full -z-10"
//             transition={{ type: "spring", stiffness: 300, damping: 25 }}
//         />
//       )}
//     </a>
//   );

//   return (
//     <>
//       <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/30 shadow-2xl backdrop-blur-2xl border-b border-white/20' : 'bg-transparent'}`}>
//         <div className="container mx-auto px-4 h-20 flex justify-between items-center">
//           <a href="#home" onClick={(e) => {e.preventDefault(); handleNavClick('home')}} className="flex items-center text-white text-xl font-bold">
//             <Shield className="mr-2 text-yellow-400" />
//             EdVerify
//           </a>
//           <div className="hidden md:flex items-center space-x-2 relative">
//             {navLinks.map(link => <NavLink key={link.id} {...link} />)}
//           </div>
//           <div className="hidden md:flex items-center">
//             {user ? (
//               <div className="relative" ref={profileRef}>
//                 <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center text-gray-300 hover:text-white transition-colors">
//                     Hi, {user.org_name || user.email.split('@')[0]}
//                     <User className="ml-2 h-5 w-5"/>
//                 </button>
//                 {isProfileOpen && (
//                     <div className="absolute right-0 mt-2 w-48 bg-gray-800/90 backdrop-blur-lg border border-gray-700 rounded-lg shadow-lg py-1">
//                         <a href="#" onClick={() => {setView(user.role); setIsProfileOpen(false);}} className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
//                             <LayoutDashboard className="mr-2 h-4 w-4"/> Dashboard
//                         </a>
//                         <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
//                             <Settings className="mr-2 h-4 w-4"/> Settings
//                         </a>
//                         <div className="border-t border-gray-700 my-1"></div>
//                         <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-sm text-red-400 hover:bg-gray-700">
//                            <LogOut className="mr-2 h-4 w-4" /> Logout
//                         </button>
//                     </div>
//                 )}
//               </div>
//             ) : (
//               <div className="space-x-2">
//                     <button onClick={openLoginModal} className="bg-transparent border border-gray-400 text-gray-300 hover:bg-gray-800 hover:border-gray-700 px-4 py-2 rounded-lg transition-colors">Login</button>
//                     <button onClick={openSignupModal} className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-4 py-2 rounded-lg transition-transform hover:scale-105">Sign Up</button>
//               </div>
//             )}
//           </div>
//           <div className="md:hidden">
//             <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white">
//               {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
//             </button>
//           </div>
//         </div>
//       </nav>
      
//       <div className={`md:hidden fixed inset-0 bg-gray-900 bg-opacity-95 z-40 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out`}>
//           <div className="flex flex-col items-center justify-center h-full space-y-8">
//             {navLinks.map(link => <NavLink key={link.id} {...link} />)}
//           </div>
//       </div>
//     </>
//   );
// };

// const HomePage = ({ setView }: { setView: (view: string) => void }) => {
//     const sentenceVariants = {
//         hidden: { opacity: 1 },
//         visible: {
//             opacity: 1,
//             transition: {
//                 staggerChildren: 0.08,
//             },
//         },
//     };

//     const blurLetterVariants = {
//         hidden: { opacity: 0, filter: "blur(8px)" },
//         visible: { opacity: 1, filter: "blur(0px)", transition: { duration: 0.6 } },
//     };

//     const crispLetterVariants = {
//         hidden: { opacity: 0, y: 20 },
//         visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
//     };

//     const line1 = "Stop Guessing.";
//     const line2 = "Start Verifying.";

//     const studentTimeline = [
//         { icon: <Search/>, title: "Search Claim", description: "Look up any internship, course, or partnership." },
//         { icon: <Shield/>, title: "Get Trust Score", description: "Receive an AI-powered score based on verified data." },
//         { icon: <CheckCircle/>, title: "Decide with Confidence", description: "Make career choices based on facts, not fiction." }
//     ];

//     const orgTimeline = [
//         { icon: <Upload/>, title: "Submit Partnership", description: "Upload your MOUs and collaboration documents." },
//         { icon: <Hourglass/>, title: "Get Verified", description: "Our system analyzes and verifies your claims." },
//         { icon: <Building/>, title: "Build Reputation", description: "Showcase your authenticity and attract top talent." }
//     ];

//     const timelineContainerVariants = {
//         hidden: { opacity: 0 },
//         visible: {
//             opacity: 1,
//             transition: { staggerChildren: 0.3 }
//         }
//     };

//     const timelineItemVariants = {
//         hidden: { opacity: 0, x: -20 },
//         visible: { opacity: 1, x: 0, transition: { duration: 0.5 } }
//     };

//     const Timeline = ({ title, items, iconColor }: { title: string, items: any[], iconColor: string }) => (
//         <motion.div variants={timelineContainerVariants}>
//             <h3 className="text-3xl font-bold text-white mb-8 flex items-center">
//                 {title === "Student Flow" ? <GraduationCap className={`mr-3 ${iconColor}`} /> : <Building className={`mr-3 ${iconColor}`} />}
//                 {title}
//             </h3>
//             <div className="relative">
//                 <div className={`absolute left-6 top-0 w-0.5 h-full ${iconColor.replace('text-', 'bg-')} opacity-30`}></div>
//                 {items.map((item, index) => (
//                     <motion.div key={index} variants={timelineItemVariants} className="flex items-start mb-8 relative">
//                         <div className={`z-10 w-12 h-12 rounded-full border-2 ${iconColor.replace('text-', 'border-')} flex items-center justify-center bg-gray-900`}>
//                             {React.cloneElement(item.icon, { className: iconColor })}
//                         </div>
//                         <div className="ml-6">
//                             <h4 className="font-bold text-white text-lg">{item.title}</h4>
//                             <p className="text-gray-400">{item.description}</p>
//                         </div>
//                     </motion.div>
//                 ))}
//             </div>
//         </motion.div>
//     );

//     return (
//         <div id="home" className="pt-20">
//           <header className="text-white text-center p-5 py-20" style={{ background: 'linear-gradient(135deg, rgba(26, 34, 56, 0.8), rgba(18, 24, 40, 0.9))' }}>
//             <motion.h1 
//                 className="text-5xl font-bold mb-2"
//                 variants={sentenceVariants}
//                 initial="hidden"
//                 animate="visible"
//             >
//                 {line1.split("").map((char, index) => (
//                     <motion.span key={char + "-" + index} variants={blurLetterVariants}>
//                         {char}
//                     </motion.span>
//                 ))}
//             </motion.h1>
//              <motion.h1 
//                 className="text-5xl font-bold"
//                 variants={sentenceVariants}
//                 initial="hidden"
//                 animate="visible"
//             >
//                 {line2.split("").map((char, index) => (
//                     <motion.span key={char + "-" + index} variants={crispLetterVariants}>
//                         {char}
//                     </motion.span>
//                 ))}
//             </motion.h1>
//             <p className="text-xl mt-4 text-gray-300">Know the truth behind every internship, certificate, or edtech claim.</p>
//             <div className="mt-8 space-x-4">
//               <button onClick={() => setView('student')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
//                 I'm a Student
//               </button>
//               <button onClick={() => setView('organization')} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
//                 I'm an Organization
//               </button>
//             </div>
//           </header>
//           <motion.section 
//             className="py-20"
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.3 }}
//           >
//             <div className="container mx-auto px-4">
//               <h2 className="text-4xl font-bold text-center mb-16 text-white">How It Works</h2>
//               <div className="grid md:grid-cols-2 gap-16">
//                 <Timeline title="Student Flow" items={studentTimeline} iconColor="text-blue-400" />
//                 <Timeline title="Organization Flow" items={orgTimeline} iconColor="text-green-400" />
//               </div>
//             </div>
//           </motion.section>
//         </div>
//     )
// };

// const AboutPage = () => {
//     const sectionVariants = {
//         hidden: { opacity: 0 },
//         visible: {
//             opacity: 1,
//             transition: {
//                 staggerChildren: 0.3,
//             },
//         },
//     };

//     const textVariants = {
//         hidden: { opacity: 0, y: 20 },
//         visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
//     };

//     const circleVariants = {
//         hidden: { opacity: 0, scale: 0.95 },
//         visible: { opacity: 1, scale: 1, transition: { duration: 0.6 } },
//     };

//     const quoteBarVariants = {
//         hidden: { scaleY: 0, originY: 0 },
//         visible: { scaleY: 1, transition: { duration: 0.5, delay: 0.5 } },
//     };

//     const quoteTextVariants = {
//         hidden: { opacity: 0 },
//         visible: { opacity: 1, transition: { duration: 0.5, delay: 1 } },
//     };
    
//     return (
//         <motion.div 
//             id="about" 
//             className="container mx-auto px-4 py-16 pt-28 text-center"
//             variants={sectionVariants}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.5 }}
//         >
//           <h2 className="text-4xl font-bold text-center mb-12 text-white relative inline-block">
//             About Us
//             <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
//           </h2>
//           <div className="grid md:grid-cols-2 gap-16 items-center text-left mt-16">
//             <motion.div variants={textVariants}>
//               <h3 className="text-3xl font-bold text-white mb-4 tracking-wide">Our Mission</h3>
//               <p className="text-gray-300 mb-12 text-lg">
//                 To build a transparent and trustworthy educational ecosystem by eradicating
//                 misinformation and empowering students and organizations with verifiable data. We
//                 believe every career decision should be made with clarity and confidence.
//               </p>
//               <div className="relative">
//                 <motion.div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" variants={quoteBarVariants}></motion.div>
//                 <motion.div variants={quoteTextVariants}>
//                     <p className="text-gray-400 italic text-lg pl-6">
//                         "Trust is the foundation of progress. We're just laying the bricks."
//                     </p>
//                     <p className="text-gray-500 mt-2 pl-6">— The EdVerify Founders</p>
//                 </motion.div>
//               </div>
//             </motion.div>
//             <motion.div variants={circleVariants} className="flex justify-center items-center">
//                 <div className="w-80 h-80 bg-gray-800/50 border border-blue-500/30 rounded-full flex flex-col justify-center items-center">
//                     <motion.div
//                         animate={{ scale: [1, 1.05, 1] }}
//                         transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
//                     >
//                         <Shield className="text-yellow-400 w-24 h-24" />
//                     </motion.div>
//                     <span className="text-5xl font-bold text-white mt-4">EdVerify</span>
//                 </div>
//             </motion.div>
//           </div>
//         </motion.div>
//     );
// };

// const ContactPage = () => {
//     const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       alert("Thank you for your message! We will get back to you soon.");
//       e.currentTarget.reset();
//     };
//     return (
//       <div id="contact" className="min-h-screen flex flex-col justify-center items-center px-4 py-16">
//         <div className="w-full max-w-2xl text-center">
//             <h2 className="text-4xl font-bold mb-12 text-white relative inline-block">
//                 Get In Touch
//                 <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
//             </h2>
//             <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mt-12 text-left">
//               <form onSubmit={handleSubmit}>
//                 <div className="mb-4">
//                   <label htmlFor="name" className="block text-gray-300 mb-2">Your Name</label>
//                   <input type="text" id="name" name="name" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
//                 </div>
//                 <div className="mb-4">
//                   <label htmlFor="email" className="block text-gray-300 mb-2">Your Email</label>
//                   <input type="email" id="email" name="email" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
//                 </div>
//                 <div className="mb-6">
//                   <label htmlFor="message" className="block text-gray-300 mb-2">Message (Partnership Inquiry, Bug Report, etc.)</label>
//                   <textarea id="message" name="message" rows={5} required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
//                 </div>
//                 <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105">
//                   Send Message
//                 </button>
//               </form>
//             </div>
//         </div>
//       </div>
//     );
// };

// // Static Course Data
// const STATIC_COURSES = [
//   { title: "Python for Everybody Specialization", platform: "Coursera", isPaid: true, price: "$49/month", link: "https://www.coursera.org/specializations/python" },
//   { title: "Python for Data Science and Machine Learning Bootcamp", platform: "Udemy", isPaid: true, price: "$19.99 (discounted)", link: "https://www.udemy.com/course/python-for-data-science-and-machine-learning-bootcamp/" },
//   { title: "Introduction to Python Programming", platform: "freeCodeCamp", isPaid: false, price: "Free", link: "https://www.freecodecamp.org/learn/scientific-computing-with-python/" },
//   { title: "Python Basics for Data Science", platform: "IBM (Coursera)", isPaid: true, price: "$39/month", link: "https://www.coursera.org/learn/python-for-data-science" },
//   { title: "Learn Python", platform: "Codecademy", isPaid: false, price: "Free (basic)", link: "https://www.codecademy.com/learn/learn-python-3" },
//   { title: "Machine Learning Crash Course with TensorFlow APIs", platform: "Google Developers", isPaid: false, price: "Free", link: "https://developers.google.com/machine-learning/crash-course" },
//   { title: "Deep Learning Specialization", platform: "Coursera", isPaid: true, price: "$49/month", link: "https://www.coursera.org/specializations/deep-learning" },
//   { title: "Data Science MicroMasters Program", platform: "edX", isPaid: true, price: "$1200", link: "https://www.edx.org/micromasters/ucsdx-data-science" },
//   { title: "Infosys Springboard - Python Programming", platform: "Infosys Springboard", isPaid: false, price: "Free", link: "https://infyspringboard.onwingspan.com/web/en/app/toc/lex_auth_01297597529452339234" },
//   { title: "Infosys Springboard - Data Science Fundamentals", platform: "Infosys Springboard", isPaid: false, price: "Free", link: "https://infyspringboard.onwingspan.com/web/en/app/toc/lex_auth_01297597529452339234" },
//   { title: "Java Programming Masterclass", platform: "Udemy", isPaid: true, price: "$14.99 (discounted)", link: "https://www.udemy.com/course/java-the-complete-java-developer-course/" },
//   { title: "Web Development Bootcamp", platform: "Udemy", isPaid: true, price: "$16.99 (discounted)", link: "https://www.udemy.com/course/the-web-developer-bootcamp/" },
// ];

// const StudentDashboard = ({ openReportModal }: { openReportModal: () => void }) => {
//     const [results, setResults] = useState<any>(null);
//     const [topClaims, setTopClaims] = useState<any[]>([]);
//     const [isLoading, setIsLoading] = useState(false);
//     const [searchQuery, setSearchQuery] = useState(''); // State for static search input
//     const [staticSearchResults, setStaticSearchResults] = useState<any[]>([]); // State for static search results

//     useEffect(() => {
//         const fetchTopClaims = async () => {
//             try {
//                 const claims = await api.getTopClaims();
//                 setTopClaims(claims);
//             } catch (error) {
//                 console.error("Failed to fetch top claims:", error);
//             }
//         };
//         fetchTopClaims();
//     }, []);

//     const handleCollaborationSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setResults(null);
//         const formData = new FormData(e.currentTarget);
//         const data = {
//             company_a: formData.get('companyA'),
//             company_b: formData.get('companyB'),
//         };
//         try {
//             const res = await api.verifyCollaboration(data);
//             setResults(res);
//         } catch (error) {
//             console.error("Collaboration verification failed:", error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     const handleDocumentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setResults(null);
//         const formData = new FormData(e.currentTarget);
//         try {
//             const res = await api.verifyDocument(formData);
//             setResults(res);
//         } catch (error) {
//             console.error("Document verification failed:", error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     // New handler for static course search
//     const handleStaticCourseSearch = (e: React.FormEvent) => {
//         e.preventDefault();
//         if (!searchQuery.trim()) {
//             setStaticSearchResults([]); // Clear results if search query is empty
//             return;
//         }

//         setIsLoading(true); // Set loading state for visual feedback
//         const lowerCaseQuery = searchQuery.toLowerCase();
//         const filteredCourses = STATIC_COURSES.filter(course =>
//             course.title.toLowerCase().includes(lowerCaseQuery) ||
//             course.platform.toLowerCase().includes(lowerCaseQuery)
//         );

//         setTimeout(() => { // Simulate network delay for better UX
//             setStaticSearchResults(filteredCourses);
//             setIsLoading(false); // Clear loading state
//         }, 500); // 500ms delay
//     };

//     return (
//         <div className="container mx-auto px-4 py-16 pt-28">
//             <h2 className="text-4xl font-bold text-center mb-12 text-white">Student Dashboard</h2>
            
//             {/* New Static Course Search Section */}
//             <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mb-8">
//                 <h4 className="text-2xl font-bold text-white mb-4">Search for Courses & Certificates (Static)</h4>
//                 <form onSubmit={handleStaticCourseSearch}>
//                     <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
//                         <input
//                             type="text"
//                             value={searchQuery}
//                             onChange={(e) => setSearchQuery(e.target.value)}
//                             className="flex-grow bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
//                             placeholder="e.g., Python, Machine Learning, Infosys"
//                             required
//                         />
//                         <button
//                             type="submit"
//                             className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center transition-transform hover:scale-105"
//                             disabled={isLoading}
//                         >
//                             <Search className="mr-2" /> {isLoading ? 'Searching...' : 'Search Courses'}
//                         </button>
//                     </div>
//                 </form>
//             </div>
            
//             {/* Display static search results */}
//             {staticSearchResults.length > 0 && (
//                 <div className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h3 className="text-3xl font-bold text-center mb-8 text-white">Static Search Results</h3>
//                     <ul className="space-y-4">
//                         {staticSearchResults.map((course, index) => (
//                             <li key={index} className="bg-gray-700 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center">
//                                 <div className="mb-2 sm:mb-0">
//                                     <h4 className="text-xl font-bold text-white">{course.title}</h4>
//                                     <p className="text-gray-400">Offered by: {course.platform}</p>
//                                     <p className="text-gray-400">Cost: {course.isPaid ? course.price : "Free"}</p>
//                                 </div>
//                                 <a href={course.link} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex-shrink-0">View Course</a>
//                             </li>
//                         ))}
//                     </ul>
//                 </div>
//             )}
//             {staticSearchResults.length === 0 && searchQuery.trim() && !isLoading && (
//                 <div className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl p-8 text-center text-gray-400">
//                     No static courses found for "{searchQuery}". Try "Python" or "Infosys".
//                 </div>
//             )}

//             {/* Existing Dashboard Content (Verify Collaboration, Verify Document, etc.) */}
//             <div className="grid md:grid-cols-2 gap-8 mt-8">
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Verify a Collaboration Claim</h4>
//                     <form onSubmit={handleCollaborationSubmit}>
//                         <input type="text" name="companyA" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 1 (e.g., Google)" required />
//                         <input type="text" name="companyB" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 2 (e.g., Stanford)" required />
//                         <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
//                             <Search className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Collaboration'}
//                         </button>
//                     </form>
//                 </div>
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Verify a Document</h4>
//                     <form onSubmit={handleDocumentSubmit}>
//                         <input type="file" name="document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" accept=".pdf,.png,.jpg,.jpeg" required />
//                         <button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
//                             <Upload className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Document'}
//                         </button>
//                     </form>
//                 </div>
//             </div>

//             {results && (
//                 <div className="mt-12 pt-8 border-t border-gray-700">
//                     <h3 className="text-3xl font-bold text-center mb-8 text-white">Verification Result</h3>
//                     <div className="grid md:grid-cols-3 gap-8">
//                         <div className="flex flex-col items-center justify-center">
//                             <h4 className="text-xl font-bold text-white mb-4">Trust Score</h4>
//                             <div className="relative w-40 h-40">
//                                 <svg className="w-full h-full" viewBox="0 0 36 36">
//                                     <path className="text-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3"></path>
//                                     <path className="text-green-500" strokeDasharray={`${results.trust_score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
//                                 </svg>
//                                 <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-yellow-400">{results.trust_score}</div>
//                             </div>
//                         </div>
//                         <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                             <h4 className="text-2xl font-bold text-white mb-4">AI Summary & Breakdown</h4>
//                             <p className="text-gray-300 mb-4">{results.summary}</p>
//                             <div className="space-y-4 mb-6">
//                                 {results.score_partitions.map((p: any, i: number) => (
//                                     <div key={i}>
//                                         <div className="flex justify-between items-center mb-1">
//                                             <strong className="text-white">{p.name}</strong>
//                                             <span className="text-gray-400">{p.weight}%</span>
//                                         </div>
//                                         <div className="w-full bg-gray-700 rounded-full h-2.5">
//                                             <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${p.weight}%` }}></div>
//                                         </div>
//                                         <small className="text-gray-500">{p.details}</small>
//                                     </div>
//                                 ))}
//                             </div>
//                             <h5 className="text-lg font-bold mt-4 text-white">Sources Used</h5>
//                             <ul className="list-disc list-inside text-blue-400 mt-2">
//                                 {results.sources_used.map((url: string, i: number) => (
//                                     <li key={i}><a href={url} target="_blank" rel="noopener noreferrer" className="hover:underline break-all">{url}</a></li>
//                                 ))}
//                             </ul>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             <div className="grid md:grid-cols-3 gap-8 mt-16">
//                 <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Top 10 Verified Claims</h4>
//                     <ul className="space-y-3">
//                         {topClaims.map((claim, i) => (
//                             <li key={i} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-lg">
//                                 <span className="text-white">{claim.claim_title} & {claim.issuing_org}</span>
//                                 <span className="bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{claim.trust_score}</span>
//                             </li>
//                         ))}
//                     </ul>
//                 </div>
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
//                     <h5 className="text-xl font-bold text-white mb-4">Found a suspicious claim?</h5>
//                     <button onClick={openReportModal} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center">
//                         <Flag className="mr-2" /> Report It
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// };

// const OrganizationDashboard = () => {
//     const { user } = useAuth();
//     const [stats, setStats] = useState<any>(null);
//     const [credentialResult, setCredentialResult] = useState<any>(null);
//     const [isLoading, setIsLoading] = useState({ partnership: false, credential: false });

//     useEffect(() => {
//         if (user?.role === 'organization' && user.org_name) {
//             const fetchStats = async () => {
//                 try {
//                     const data = await api.getOrgStats(user.org_name!);
//                     setStats(data);
//                 } catch (error) {
//                     console.error("Failed to fetch org stats", error);
//                     alert((error as Error).message);
//                 }
//             };
//             fetchStats();
//         }
//     }, [user]);

//     if (!user || user.role !== 'organization') {
//         return (
//             <div className="container mx-auto px-4 py-16 pt-28 text-center">
//                 <p className="text-2xl text-white">Please log in as an organization to access this dashboard.</p>
//             </div>
//         );
//     }

//     const handlePartnershipSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(prev => ({ ...prev, partnership: true }));
//         const formData = new FormData(e.currentTarget);
//         try {
//             const data = await api.submitPartnership(user.org_name!, formData);
//             alert(data.message);
//             // Optionally refresh stats or show a success message
//         } catch (error) {
//             console.error(error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(prev => ({ ...prev, partnership: false }));
//         }
//     };

//     const handleCredentialSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(prev => ({ ...prev, credential: true }));
//         const formData = new FormData(e.currentTarget);
//         formData.append('org_name', user.org_name || '');
//         try {
//             const res = await api.issueCredential(formData);
//             setCredentialResult(res.credential);
//             alert(res.message);
//         } catch (error) {
//             console.error(error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(prev => ({ ...prev, credential: false }));
//         }
//     };
    
//     const StatCard = ({ icon, title, value, colorClass }: { icon: React.ReactNode, title: string, value: number, colorClass: string }) => (
//         <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-center">
//             <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 ${colorClass}`}>
//                 {icon}
//             </div>
//             <p className="text-4xl font-bold text-white">{value}</p>
//             <h5 className="text-lg text-gray-400">{title}</h5>
//         </div>
//     );

//     return (
//         <div className="container mx-auto px-4 py-16 pt-28">
//             <h2 className="text-4xl font-bold text-center mb-4 text-white">{user.org_name} Dashboard</h2>
//             {stats && (
//                 <div className="grid md:grid-cols-4 gap-8 mb-12">
//                    <StatCard icon={<CheckCircle className="text-white"/>} title="Verified" value={stats.verified} colorClass="bg-green-500/50" />
//                    <StatCard icon={<Hourglass className="text-white"/>} title="Pending" value={stats.pending} colorClass="bg-yellow-500/50" />
//                    <StatCard icon={<XCircle className="text-white"/>} title="Rejected" value={stats.rejected} colorClass="bg-red-500/50" />
//                    <StatCard icon={<SearchCheck className="text-white"/>} title="Total Queries" value={stats.trust_score_queries} colorClass="bg-blue-500/50" />
//                 </div>
//             )}
//             <div className="grid md:grid-cols-2 gap-8">
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Submit New Partnership</h4>
//                     <form onSubmit={handlePartnershipSubmit}>
//                          <input type="text" name="partner_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Partner Company/Institute Name" required />
//                          <select name="partnership_type" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" required>
//                             <option value="">Select Partnership Type...</option>
//                             <option>Internship</option>
//                             <option>Certification Program</option>
//                             <option>Joint Research</option>
//                          </select>
//                          <label className="text-gray-400 mb-2 block">Proof Document (PDF, JPG)</label>
//                          <input type="file" name="mou_document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" required />
//                          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.partnership}>
//                             {isLoading.partnership ? 'Submitting...' : 'Submit for Verification'}
//                          </button>
//                     </form>
//                 </div>
//                    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Issue a Verifiable Credential</h4>
//                     <form onSubmit={handleCredentialSubmit}>
//                         <input type="text" name="recipient_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Recipient's Full Name" required />
//                         <input type="text" name="course_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Course or Certificate Title" required />
//                         <label className="text-gray-400 mb-2 block">Certificate File (PDF)</label>
//                         <input type="file" name="certificate_prototype" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" accept=".pdf" required />
//                          <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.credential}>
//                             {isLoading.credential ? 'Issuing...' : 'Issue Credential'}
//                         </button>
//                     </form>
//                 </div>
//             </div>
//             {credentialResult && (
//                 <div className="mt-8 bg-green-900/50 border border-green-700 text-white p-6 rounded-lg">
//                     <h4 className="text-xl font-bold">Credential Issued!</h4>
//                     <p><strong>Recipient:</strong> {credentialResult.recipient_name}</p>
//                     <p><strong>Course:</strong> {credentialResult.course_name}</p>
//                     <p><strong>Credential ID:</strong> <code className="bg-gray-700 p-1 rounded">{credentialResult.credential_id}</code></p>
//                     <a href={`${API_URL}/credentials/verify/${credentialResult.credential_id}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Share Verification Link</a>
//                 </div>
//             )}
//         </div>
//     );
// };

// const Modal = ({ isOpen, onClose, children, title }: { isOpen: boolean, onClose: () => void, children: React.ReactNode, title: string }) => {
//     if (!isOpen) return null;

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
//             <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-md m-4 border border-gray-700">
//                 <div className="flex justify-between items-center mb-4">
//                     <h2 className="text-2xl font-bold text-white">{title}</h2>
//                     <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
//                 </div>
//                 {children}
//             </div>
//         </div>
//     );
// };

// function AppContent() {
//   const [view, setView] = useState('landing');
//   const [activeSection, setActiveSection] = useState('home');
//   const [isLoginModalOpen, setLoginModalOpen] = useState(false);
//   const [isSignupModalOpen, setSignupModalOpen] = useState(false);
//   const [isReportModalOpen, setReportModalOpen] = useState(false);
//   const { login } = useAuth();
  
//     useEffect(() => {
//     if (view !== 'landing') {
//       setActiveSection(''); 
//       return;
//     }

//     const observer = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((entry) => {
//           if (entry.isIntersecting) {
//             setActiveSection(entry.target.id);
//           }
//         });
//       },
//       { rootMargin: '-40% 0px -60% 0px' }
//     );

//     const sections = document.querySelectorAll('#home, #about, #contact');
//     sections.forEach((section) => observer.observe(section));

//     return () => sections.forEach((section) => observer.unobserve(section));
//   }, [view]);

//   const renderContent = () => {
//     switch (view) {
//       case 'student':
//         return <StudentDashboard openReportModal={() => setReportModalOpen(true)} />;
//       case 'organization':
//         return <OrganizationDashboard />;
//       default:
//         return (
//           <>
//             <HomePage setView={setView} />
//             <AboutPage />
//             <ContactPage />
//           </>
//         );
//     }
//   };

//   const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const credentials = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.login(credentials);
//           login(data.user);
//           setLoginModalOpen(false);
//       } catch (error) {
//           console.error("Login API call failed:", error);
//           alert((error as Error).message);
//       }
//   };

//   const handleSignupSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const signupData = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.signup(signupData);
//           alert(data.message);
//           setSignupModalOpen(false);
//       } catch (error) {
//           console.error("Signup API call failed:", error);
//           alert((error as Error).message);
//       }
//   };

//   const handleReportSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const reportData = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.reportClaim(reportData);
//           alert(data.message);
//           setReportModalOpen(false);
//       } catch (error) {
//           console.error("Report claim API call failed:", error);
//           alert((error as Error).message);
//       }
//   };

//   return (
//       <div className="bg-gray-900 min-h-screen text-white font-sans">
//         <Navbar activeSection={activeSection} setView={setView} openLoginModal={() => setLoginModalOpen(true)} openSignupModal={() => setSignupModalOpen(true)} openReportModal={() => setReportModalOpen(true)} />
//         <main>
//           {renderContent()}
//         </main>

//         <Modal isOpen={isLoginModalOpen} onClose={() => setLoginModalOpen(false)} title="Login">
//             <form onSubmit={handleLoginSubmit}>
//                 <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">Login</button>
//             </form>
//         </Modal>

//         <Modal isOpen={isSignupModalOpen} onClose={() => setSignupModalOpen(false)} title="Sign Up">
//             <form onSubmit={handleSignupSubmit}>
//                 <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <select name="role" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4">
//                     <option value="">I am a...</option>
//                     <option value="student">Student</option>
//                     <option value="organization">Organization</option>
//                 </select>
//                 <input name="org_name" type="text" placeholder="Organization Name (if applicable)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 rounded-lg">Sign Up</button>
//             </form>
//         </Modal>

//         <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} title="Report Suspicious Claim">
//             <form onSubmit={handleReportSubmit}>
//                 <input name="company_a" type="text" placeholder="Company / Institute 1" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="company_b" type="text" placeholder="Company / Institute 2 (Optional)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <textarea name="description" placeholder="Why do you suspect this claim?" required rows={4} className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4"></textarea>
//                 <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg">Submit Report</button>
//             </form>
//         </Modal>

//       </div>
//   );
// }


// // --- Main App Component ---
// export default function App() {
//   return (
//     <AuthProvider>
//       <AppContent />
//     </AuthProvider>
//   );
// }




// ADDED SUSCRIBE BUTTON

// "use client";
// import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
// import { Shield, User, LogOut, Search, Upload, Flag, Building, GraduationCap, CheckCircle, XCircle, Hourglass, SearchCheck, Menu, X, LayoutDashboard, Settings, Bell } from 'lucide-react'; // Added Bell icon
// import { motion } from 'framer-motion';

// // --- Helper Types & Context ---
// interface User {
//   id: number;
//   email: string;
//   role: 'student' | 'organization';
//   org_name?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   login: (userData: User) => void;
//   logout: () => void;
// }

// const AuthContext = createContext<AuthContextType | null>(null);

// const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error("useAuth must be used within an AuthProvider");
//   }
//   return context;
// };

// const AuthProvider = ({ children }: { children: React.ReactNode }) => {
//   const [user, setUser] = useState<User | null>(null);

//   useEffect(() => {
//     const storedUser = sessionStorage.getItem('user');
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//     }
//   }, []);

//   const login = (userData: User) => {
//     setUser(userData);
//     sessionStorage.setItem('user', JSON.stringify(userData));
//   };

//   const logout = () => {
//     setUser(null);
//     sessionStorage.removeItem('user');
//   };

//   return (
//     <AuthContext.Provider value={{ user, login, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };


// // --- API Service (Live) ---
// const API_URL = 'http://127.0.0.1:5000';

// const handleResponse = async (response: Response) => {
//     if (!response.ok) {
//         let errorDetails = `Server error: ${response.status} ${response.statusText}`;
//         try {
//             // Attempt to parse JSON error from server response
//             const errorData = await response.json();
//             errorDetails = errorData.error || errorDetails;
//         } catch (e) {
//             // If JSON parsing fails, it means the server didn't send a JSON error or no body
//             console.error("Failed to parse error response JSON or no response body:", e);
//         }
//         throw new Error(errorDetails);
//     }
//     return response.json();
// };

// const api = {
//   login: async (credentials: any) => {
//     const response = await fetch(`${API_URL}/login`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(credentials),
//     });
//     return handleResponse(response);
//   },
//   signup: async (data: any) => {
//     const response = await fetch(`${API_URL}/signup`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   verifyCollaboration: async (data: any) => {
//     const response = await fetch(`${API_URL}/student/check-collaboration`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   verifyDocument: async (formData: FormData) => {
//     const response = await fetch(`${API_URL}/student/verify-document`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   getTopClaims: async () => {
//     const response = await fetch(`${API_URL}/student/top-claims`);
//     return handleResponse(response);
//   },
//   reportClaim: async (data: any) => {
//       const response = await fetch(`${API_URL}/student/report-claim`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   getOrgStats: async (orgName: string) => {
//     const response = await fetch(`${API_URL}/organization/${orgName}/stats`);
//     return handleResponse(response);
//   },
//   submitPartnership: async (orgName: string, formData: FormData) => {
//     const response = await fetch(`${API_URL}/organization/${orgName}/partnerships`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   issueCredential: async (formData: FormData) => {
//     const response = await fetch(`${API_URL}/organization/credentials/issue`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   // Removed searchCourses from here as it's now static on the frontend.
//   // If you later decide to use a backend for dynamic search, re-add it here.
// };


// // --- Components ---

// const Navbar = ({ activeSection, setView, openLoginModal, openSignupModal, openReportModal }: { activeSection: string, setView: (view: string) => void, openLoginModal: () => void, openSignupModal: () => void, openReportModal: () => void }) => {
//   const { user, logout } = useAuth();
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [isProfileOpen, setIsProfileOpen] = useState(false);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const profileRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const handleScroll = () => setIsScrolled(window.scrollY > 10);
//     const handleClickOutside = (event: MouseEvent) => {
//       if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
//         setIsProfileOpen(false);
//       }
//     };

//     window.addEventListener('scroll', handleScroll);
//     document.addEventListener('mousedown', handleClickOutside);

//     return () => {
//       window.removeEventListener('scroll', handleScroll);
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, []);

//   const handleLogout = () => {
//     logout();
//     setView('landing');
//     setIsProfileOpen(false);
//   };
  
//   const scrollToSection = (sectionId: string) => {
//     const section = document.getElementById(sectionId);
//     if (section) {
//         section.scrollIntoView({ behavior: 'smooth' });
//     }
//   };

//   const handleNavClick = (id: string) => {
//     if (id === 'report') {
//         openReportModal();
//     } else {
//         setView('landing');
//         setTimeout(() => scrollToSection(id), 0);
//     }
//     setIsMenuOpen(false);
//   };

//   const navLinks = [
//     { id: 'home', label: 'Home' },
//     { id: 'about', label: 'About' },
//     { id: 'report', label: 'Report' },
//     { id: 'contact', label: 'Contact' },
//   ];

//   const NavLink = ({ id, label }: { id: string, label: string }) => (
//     <a
//       href={`#${id}`}
//       onClick={(e) => {
//         e.preventDefault();
//         handleNavClick(id);
//       }}
//       className={`relative px-4 py-2 rounded-full text-lg md:text-base transition-colors duration-300 z-10 ${
//           activeSection === id ? 'text-white' : 'text-gray-300 hover:text-white'
//       }`}
//     >
//       {label}
//       {activeSection === id && (
//         <motion.span
//             layoutId="bubble"
//             className="absolute inset-0 bg-white/10 border border-white/20 rounded-full -z-10"
//             transition={{ type: "spring", stiffness: 300, damping: 25 }}
//         />
//       )}
//     </a>
//   );

//   return (
//     <>
//       <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/30 shadow-2xl backdrop-blur-2xl border-b border-white/20' : 'bg-transparent'}`}>
//         <div className="container mx-auto px-4 h-20 flex justify-between items-center">
//           <a href="#home" onClick={(e) => {e.preventDefault(); handleNavClick('home')}} className="flex items-center text-white text-xl font-bold">
//             <Shield className="mr-2 text-yellow-400" />
//             EdVerify
//           </a>
//           <div className="hidden md:flex items-center space-x-2 relative">
//             {navLinks.map(link => <NavLink key={link.id} {...link} />)}
//           </div>
//           <div className="hidden md:flex items-center">
//             {user ? (
//               <div className="relative" ref={profileRef}>
//                 <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center text-gray-300 hover:text-white transition-colors">
//                     Hi, {user.org_name || user.email.split('@')[0]}
//                     <User className="ml-2 h-5 w-5"/>
//                 </button>
//                 {isProfileOpen && (
//                     <div className="absolute right-0 mt-2 w-48 bg-gray-800/90 backdrop-blur-lg border border-gray-700 rounded-lg shadow-lg py-1">
//                         <a href="#" onClick={() => {setView(user.role); setIsProfileOpen(false);}} className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
//                             <LayoutDashboard className="mr-2 h-4 w-4"/> Dashboard
//                         </a>
//                         <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
//                             <Settings className="mr-2 h-4 w-4"/> Settings
//                         </a>
//                         <div className="border-t border-gray-700 my-1"></div>
//                         <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-sm text-red-400 hover:bg-gray-700">
//                            <LogOut className="mr-2 h-4 w-4" /> Logout
//                         </button>
//                     </div>
//                 )}
//               </div>
//             ) : (
//               <div className="space-x-2">
//                     <button onClick={openLoginModal} className="bg-transparent border border-gray-400 text-gray-300 hover:bg-gray-800 hover:border-gray-700 px-4 py-2 rounded-lg transition-colors">Login</button>
//                     <button onClick={openSignupModal} className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-4 py-2 rounded-lg transition-transform hover:scale-105">Sign Up</button>
//               </div>
//             )}
//           </div>
//           <div className="md:hidden">
//             <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white">
//               {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
//             </button>
//           </div>
//         </div>
//       </nav>
      
//       <div className={`md:hidden fixed inset-0 bg-gray-900 bg-opacity-95 z-40 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out`}>
//           <div className="flex flex-col items-center justify-center h-full space-y-8">
//             {navLinks.map(link => <NavLink key={link.id} {...link} />)}
//           </div>
//       </div>
//     </>
//   );
// };

// const HomePage = ({ setView }: { setView: (view: string) => void }) => {
//     const sentenceVariants = {
//         hidden: { opacity: 1 },
//         visible: {
//             opacity: 1,
//             transition: {
//                 staggerChildren: 0.08,
//             },
//         },
//     };

//     const blurLetterVariants = {
//         hidden: { opacity: 0, filter: "blur(8px)" },
//         visible: { opacity: 1, filter: "blur(0px)", transition: { duration: 0.6 } },
//     };

//     const crispLetterVariants = {
//         hidden: { opacity: 0, y: 20 },
//         visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
//     };

//     const line1 = "Stop Guessing.";
//     const line2 = "Start Verifying.";

//     const studentTimeline = [
//         { icon: <Search/>, title: "Search Claim", description: "Look up any internship, course, or partnership." },
//         { icon: <Shield/>, title: "Get Trust Score", description: "Receive an AI-powered score based on verified data." },
//         { icon: <CheckCircle/>, title: "Decide with Confidence", description: "Make career choices based on facts, not fiction." }
//     ];

//     const orgTimeline = [
//         { icon: <Upload/>, title: "Submit Partnership", description: "Upload your MOUs and collaboration documents." },
//         { icon: <Hourglass/>, title: "Get Verified", description: "Our system analyzes and verifies your claims." },
//         { icon: <Building/>, title: "Build Reputation", description: "Showcase your authenticity and attract top talent." }
//     ];

//     const timelineContainerVariants = {
//         hidden: { opacity: 0 },
//         visible: {
//             opacity: 1,
//             transition: { staggerChildren: 0.3 }
//         }
//     };

//     const timelineItemVariants = {
//         hidden: { opacity: 0, x: -20 },
//         visible: { opacity: 1, x: 0, transition: { duration: 0.5 } }
//     };

//     const Timeline = ({ title, items, iconColor }: { title: string, items: any[], iconColor: string }) => (
//         <motion.div variants={timelineContainerVariants}>
//             <h3 className="text-3xl font-bold text-white mb-8 flex items-center">
//                 {title === "Student Flow" ? <GraduationCap className={`mr-3 ${iconColor}`} /> : <Building className={`mr-3 ${iconColor}`} />}
//                 {title}
//             </h3>
//             <div className="relative">
//                 <div className={`absolute left-6 top-0 w-0.5 h-full ${iconColor.replace('text-', 'bg-')} opacity-30`}></div>
//                 {items.map((item, index) => (
//                     <motion.div key={index} variants={timelineItemVariants} className="flex items-start mb-8 relative">
//                         <div className={`z-10 w-12 h-12 rounded-full border-2 ${iconColor.replace('text-', 'border-')} flex items-center justify-center bg-gray-900`}>
//                             {React.cloneElement(item.icon, { className: iconColor })}
//                         </div>
//                         <div className="ml-6">
//                             <h4 className="font-bold text-white text-lg">{item.title}</h4>
//                             <p className="text-gray-400">{item.description}</p>
//                         </div>
//                     </motion.div>
//                 ))}
//             </div>
//         </motion.div>
//     );

//     return (
//         <div id="home" className="pt-20">
//           <header className="text-white text-center p-5 py-20" style={{ background: 'linear-gradient(135deg, rgba(26, 34, 56, 0.8), rgba(18, 24, 40, 0.9))' }}>
//             <motion.h1 
//                 className="text-5xl font-bold mb-2"
//                 variants={sentenceVariants}
//                 initial="hidden"
//                 animate="visible"
//             >
//                 {line1.split("").map((char, index) => (
//                     <motion.span key={char + "-" + index} variants={blurLetterVariants}>
//                         {char}
//                     </motion.span>
//                 ))}
//             </motion.h1>
//              <motion.h1 
//                 className="text-5xl font-bold"
//                 variants={sentenceVariants}
//                 initial="hidden"
//                 animate="visible"
//             >
//                 {line2.split("").map((char, index) => (
//                     <motion.span key={char + "-" + index} variants={crispLetterVariants}>
//                         {char}
//                     </motion.span>
//                 ))}
//             </motion.h1>
//             <p className="text-xl mt-4 text-gray-300">Know the truth behind every internship, certificate, or edtech claim.</p>
//             <div className="mt-8 space-x-4">
//               <button onClick={() => setView('student')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
//                 I'm a Student
//               </button>
//               <button onClick={() => setView('organization')} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
//                 I'm an Organization
//               </button>
//             </div>
//           </header>
//           <motion.section 
//             className="py-20"
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.3 }}
//           >
//             <div className="container mx-auto px-4">
//               <h2 className="text-4xl font-bold text-center mb-16 text-white">How It Works</h2>
//               <div className="grid md:grid-cols-2 gap-16">
//                 <Timeline title="Student Flow" items={studentTimeline} iconColor="text-blue-400" />
//                 <Timeline title="Organization Flow" items={orgTimeline} iconColor="text-green-400" />
//               </div>
//             </div>
//           </motion.section>
//         </div>
//     )
// };

// const AboutPage = () => {
//     const sectionVariants = {
//         hidden: { opacity: 0 },
//         visible: {
//             opacity: 1,
//             transition: {
//                 staggerChildren: 0.3,
//             },
//         },
//     };

//     const textVariants = {
//         hidden: { opacity: 0, y: 20 },
//         visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
//     };

//     const circleVariants = {
//         hidden: { opacity: 0, scale: 0.95 },
//         visible: { opacity: 1, scale: 1, transition: { duration: 0.6 } },
//     };

//     const quoteBarVariants = {
//         hidden: { scaleY: 0, originY: 0 },
//         visible: { scaleY: 1, transition: { duration: 0.5, delay: 0.5 } },
//     };

//     const quoteTextVariants = {
//         hidden: { opacity: 0 },
//         visible: { opacity: 1, transition: { duration: 0.5, delay: 1 } },
//     };
    
//     return (
//         <motion.div 
//             id="about" 
//             className="container mx-auto px-4 py-16 pt-28 text-center"
//             variants={sectionVariants}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.5 }}
//         >
//           <h2 className="text-4xl font-bold text-center mb-12 text-white relative inline-block">
//             About Us
//             <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
//           </h2>
//           <div className="grid md:grid-cols-2 gap-16 items-center text-left mt-16">
//             <motion.div variants={textVariants}>
//               <h3 className="text-3xl font-bold text-white mb-4 tracking-wide">Our Mission</h3>
//               <p className="text-gray-300 mb-12 text-lg">
//                 To build a transparent and trustworthy educational ecosystem by eradicating
//                 misinformation and empowering students and organizations with verifiable data. We
//                 believe every career decision should be made with clarity and confidence.
//               </p>
//               <div className="relative">
//                 <motion.div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" variants={quoteBarVariants}></motion.div>
//                 <motion.div variants={quoteTextVariants}>
//                     <p className="text-gray-400 italic text-lg pl-6">
//                         "Trust is the foundation of progress. We're just laying the bricks."
//                     </p>
//                     <p className="text-gray-500 mt-2 pl-6">— The EdVerify Founders</p>
//                 </motion.div>
//               </div>
//             </motion.div>
//             <motion.div variants={circleVariants} className="flex justify-center items-center">
//                 <div className="w-80 h-80 bg-gray-800/50 border border-blue-500/30 rounded-full flex flex-col justify-center items-center">
//                     <motion.div
//                         animate={{ scale: [1, 1.05, 1] }}
//                         transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
//                     >
//                         <Shield className="text-yellow-400 w-24 h-24" />
//                     </motion.div>
//                     <span className="text-5xl font-bold text-white mt-4">EdVerify</span>
//                 </div>
//             </motion.div>
//           </div>
//         </motion.div>
//     );
// };

// const ContactPage = () => {
//     const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       alert("Thank you for your message! We will get back to you soon.");
//       e.currentTarget.reset();
//     };
//     return (
//       <div id="contact" className="min-h-screen flex flex-col justify-center items-center px-4 py-16">
//         <div className="w-full max-w-2xl text-center">
//             <h2 className="text-4xl font-bold mb-12 text-white relative inline-block">
//                 Get In Touch
//                 <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
//             </h2>
//             <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mt-12 text-left">
//               <form onSubmit={handleSubmit}>
//                 <div className="mb-4">
//                   <label htmlFor="name" className="block text-gray-300 mb-2">Your Name</label>
//                   <input type="text" id="name" name="name" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
//                 </div>
//                 <div className="mb-4">
//                   <label htmlFor="email" className="block text-gray-300 mb-2">Your Email</label>
//                   <input type="email" id="email" name="email" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
//                 </div>
//                 <div className="mb-6">
//                   <label htmlFor="message" className="block text-gray-300 mb-2">Message (Partnership Inquiry, Bug Report, etc.)</label>
//                   <textarea id="message" name="message" rows={5} required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
//                 </div>
//                 <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105">
//                   Send Message
//                 </button>
//               </form>
//             </div>
//         </div>
//       </div>
//     );
// };

// // Static Course Data
// const STATIC_COURSES = [
//   { title: "Python for Everybody Specialization", platform: "Coursera", isPaid: true, price: "$49/month", link: "https://www.coursera.org/specializations/python" },
//   { title: "Python for Data Science and Machine Learning Bootcamp", platform: "Udemy", isPaid: true, price: "$19.99 (discounted)", link: "https://www.udemy.com/course/python-for-data-science-and-machine-learning-bootcamp/" },
//   { title: "Introduction to Python Programming", platform: "freeCodeCamp", isPaid: false, price: "Free", link: "https://www.freecodecamp.org/learn/scientific-computing-with-python/" },
//   { title: "Python Basics for Data Science", platform: "IBM (Coursera)", isPaid: true, price: "$39/month", link: "https://www.coursera.org/learn/python-for-data-science" },
//   { title: "Learn Python", platform: "Codecademy", isPaid: false, price: "Free (basic)", link: "https://www.codecademy.com/learn/learn-python-3" },
//   { title: "Machine Learning Crash Course with TensorFlow APIs", platform: "Google Developers", isPaid: false, price: "Free", link: "https://developers.google.com/machine-learning/crash-course" },
//   { title: "Deep Learning Specialization", platform: "Coursera", isPaid: true, price: "$49/month", link: "https://www.coursera.org/specializations/deep-learning" },
//   { title: "Data Science MicroMasters Program", platform: "edX", isPaid: true, price: "$1200", link: "https://www.edx.org/micromasters/ucsdx-data-science" },
//   { title: "Infosys Springboard - Python Programming", platform: "Infosys Springboard", isPaid: false, price: "Free", link: "https://infyspringboard.onwingspan.com/web/en/app/toc/lex_auth_01297597529452339234" },
//   { title: "Infosys Springboard - Data Science Fundamentals", platform: "Infosys Springboard", isPaid: false, price: "Free", link: "https://infyspringboard.onwingspan.com/web/en/app/toc/lex_auth_01297597529452339234" },
//   { title: "Java Programming Masterclass", platform: "Udemy", isPaid: true, price: "$14.99 (discounted)", link: "https://www.udemy.com/course/java-the-complete-java-developer-course/" },
//   { title: "Web Development Bootcamp", platform: "Udemy", isPaid: true, price: "$16.99 (discounted)", link: "https://www.udemy.com/course/the-web-developer-bootcamp/" },
// ];

// const StudentDashboard = ({ openReportModal }: { openReportModal: () => void }) => {
//     const [results, setResults] = useState<any>(null);
//     const [topClaims, setTopClaims] = useState<any[]>([]);
//     const [isLoading, setIsLoading] = useState(false);
//     const [searchQuery, setSearchQuery] = useState(''); // State for static search input
//     const [staticSearchResults, setStaticSearchResults] = useState<any[]>([]); // State for static search results

//     useEffect(() => {
//         const fetchTopClaims = async () => {
//             try {
//                 const claims = await api.getTopClaims();
//                 setTopClaims(claims);
//             } catch (error) {
//                 console.error("Failed to fetch top claims:", error);
//             }
//         };
//         fetchTopClaims();
//     }, []);

//     const handleCollaborationSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setResults(null);
//         const formData = new FormData(e.currentTarget);
//         const data = {
//             company_a: formData.get('companyA'),
//             company_b: formData.get('companyB'),
//         };
//         try {
//             const res = await api.verifyCollaboration(data);
//             setResults(res);
//         } catch (error) {
//             console.error("Collaboration verification failed:", error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     const handleDocumentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setResults(null);
//         const formData = new FormData(e.currentTarget);
//         try {
//             const res = await api.verifyDocument(formData);
//             setResults(res);
//         } catch (error) {
//             console.error("Document verification failed:", error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     // New handler for static course search
//     const handleStaticCourseSearch = (e: React.FormEvent) => {
//         e.preventDefault();
//         if (!searchQuery.trim()) {
//             setStaticSearchResults([]); // Clear results if search query is empty
//             return;
//         }

//         setIsLoading(true); // Set loading state for visual feedback
//         const lowerCaseQuery = searchQuery.toLowerCase();
//         const filteredCourses = STATIC_COURSES.filter(course =>
//             course.title.toLowerCase().includes(lowerCaseQuery) ||
//             course.platform.toLowerCase().includes(lowerCaseQuery)
//         );

//         setTimeout(() => { // Simulate network delay for better UX
//             setStaticSearchResults(filteredCourses);
//             setIsLoading(false); // Clear loading state
//         }, 500); // 500ms delay
//     };

//     // Handler for the new "Subscribe for Alerts" button
//     const handleSubscribeAlerts = () => {
//         alert("You have successfully subscribed for alerts! We'll notify you of new relevant courses.");
//     };

//     return (
//         <div className="container mx-auto px-4 py-16 pt-28">
//             <h2 className="text-4xl font-bold text-center mb-12 text-white">Student Dashboard</h2>
            
//             {/* New Static Course Search Section */}
//             <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mb-8">
//                 <h4 className="text-2xl font-bold text-white mb-4">Search for Courses & Certificates (Static)</h4>
//                 <form onSubmit={handleStaticCourseSearch}>
//                     <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
//                         <input
//                             type="text"
//                             value={searchQuery}
//                             onChange={(e) => setSearchQuery(e.target.value)}
//                             className="flex-grow bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
//                             placeholder="e.g., Python, Machine Learning, Infosys"
//                             required
//                         />
//                         <button
//                             type="submit"
//                             className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center transition-transform hover:scale-105"
//                             disabled={isLoading}
//                         >
//                             <Search className="mr-2" /> {isLoading ? 'Searching...' : 'Search Courses'}
//                         </button>
//                     </div>
//                 </form>
//             </div>
            
//             {/* Display static search results */}
//             {staticSearchResults.length > 0 && (
//                 <div className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h3 className="text-3xl font-bold text-center mb-8 text-white">Static Search Results</h3>
//                     <ul className="space-y-4">
//                         {staticSearchResults.map((course, index) => (
//                             <li key={index} className="bg-gray-700 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center">
//                                 <div className="mb-2 sm:mb-0">
//                                     <h4 className="text-xl font-bold text-white">{course.title}</h4>
//                                     <p className="text-gray-400">Offered by: {course.platform}</p>
//                                     <p className="text-gray-400">Cost: {course.isPaid ? course.price : "Free"}</p>
//                                 </div>
//                                 <a href={course.link} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex-shrink-0">View Course</a>
//                             </li>
//                         ))}
//                     </ul>
//                 </div>
//             )}
//             {staticSearchResults.length === 0 && searchQuery.trim() && !isLoading && (
//                 <div className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl p-8 text-center text-gray-400">
//                     No static courses found for "{searchQuery}". Try "Python" or "Infosys".
//                 </div>
//             )}

//             {/* Existing Dashboard Content (Verify Collaboration, Verify Document, etc.) */}
//             <div className="grid md:grid-cols-2 gap-8 mt-8">
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Verify a Collaboration Claim</h4>
//                     <form onSubmit={handleCollaborationSubmit}>
//                         <input type="text" name="companyA" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 1 (e.g., Google)" required />
//                         <input type="text" name="companyB" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 2 (e.g., Stanford)" required />
//                         <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
//                             <Search className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Collaboration'}
//                         </button>
//                     </form>
//                 </div>
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Verify a Document</h4>
//                     <form onSubmit={handleDocumentSubmit}>
//                         <input type="file" name="document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" accept=".pdf,.png,.jpg,.jpeg" required />
//                         <button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
//                             <Upload className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Document'}
//                         </button>
//                     </form>
//                 </div>
//             </div>

//             {results && (
//                 <div className="mt-12 pt-8 border-t border-gray-700">
//                     <h3 className="text-3xl font-bold text-center mb-8 text-white">Verification Result</h3>
//                     <div className="grid md:grid-cols-3 gap-8">
//                         <div className="flex flex-col items-center justify-center">
//                             <h4 className="text-xl font-bold text-white mb-4">Trust Score</h4>
//                             <div className="relative w-40 h-40">
//                                 <svg className="w-full h-full" viewBox="0 0 36 36">
//                                     <path className="text-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3"></path>
//                                     <path className="text-green-500" strokeDasharray={`${results.trust_score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
//                                 </svg>
//                                 <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-yellow-400">{results.trust_score}</div>
//                             </div>
//                         </div>
//                         <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                             <h4 className="text-2xl font-bold text-white mb-4">AI Summary & Breakdown</h4>
//                             <p className="text-gray-300 mb-4">{results.summary}</p>
//                             <div className="space-y-4 mb-6">
//                                 {results.score_partitions.map((p: any, i: number) => (
//                                     <div key={i}>
//                                         <div className="flex justify-between items-center mb-1">
//                                             <strong className="text-white">{p.name}</strong>
//                                             <span className="text-gray-400">{p.weight}%</span>
//                                         </div>
//                                         <div className="w-full bg-gray-700 rounded-full h-2.5">
//                                             <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${p.weight}%` }}></div>
//                                         </div>
//                                         <small className="text-gray-500">{p.details}</small>
//                                     </div>
//                                 ))}
//                             </div>
//                             <h5 className="text-lg font-bold mt-4 text-white">Sources Used</h5>
//                             <ul className="list-disc list-inside text-blue-400 mt-2">
//                                 {results.sources_used.map((url: string, i: number) => (
//                                     <li key={i}><a href={url} target="_blank" rel="noopener noreferrer" className="hover:underline break-all">{url}</a></li>
//                                 ))}
//                             </ul>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             <div className="grid md:grid-cols-3 gap-8 mt-16">
//                 <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Top 10 Verified Claims</h4>
//                     <ul className="space-y-3">
//                         {topClaims.map((claim, i) => (
//                             <li key={i} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-lg">
//                                 <span className="text-white">{claim.claim_title} & {claim.issuing_org}</span>
//                                 <span className="bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{claim.trust_score}</span>
//                             </li>
//                         ))}
//                     </ul>
//                 </div>
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
//                     <h5 className="text-xl font-bold text-white mb-4">Found a suspicious claim?</h5>
//                     <button onClick={openReportModal} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center">
//                         <Flag className="mr-2" /> Report It
//                     </button>
//                 </div>
//             </div>

//             {/* New Subscribe for Alerts Button */}
//             <div className="mt-16 text-center">
//                 <button
//                     onClick={handleSubscribeAlerts}
//                     className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-8 rounded-lg flex items-center justify-center mx-auto transition-transform hover:scale-105 shadow-lg"
//                 >
//                     <Bell className="mr-2 text-gray-900" size={20} /> Subscribe for Alerts
//                 </button>
//             </div>
//         </div>
//     );
// };

// const OrganizationDashboard = () => {
//     const { user } = useAuth();
//     const [stats, setStats] = useState<any>(null);
//     const [credentialResult, setCredentialResult] = useState<any>(null);
//     const [isLoading, setIsLoading] = useState({ partnership: false, credential: false });

//     useEffect(() => {
//         if (user?.role === 'organization' && user.org_name) {
//             const fetchStats = async () => {
//                 try {
//                     const data = await api.getOrgStats(user.org_name!);
//                     setStats(data);
//                 } catch (error) {
//                     console.error("Failed to fetch org stats", error);
//                     alert((error as Error).message);
//                 }
//             };
//             fetchStats();
//         }
//     }, [user]);

//     if (!user || user.role !== 'organization') {
//         return (
//             <div className="container mx-auto px-4 py-16 pt-28 text-center">
//                 <p className="text-2xl text-white">Please log in as an organization to access this dashboard.</p>
//             </div>
//         );
//     }

//     const handlePartnershipSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(prev => ({ ...prev, partnership: true }));
//         const formData = new FormData(e.currentTarget);
//         try {
//             const data = await api.submitPartnership(user.org_name!, formData);
//             alert(data.message);
//             // Optionally refresh stats or show a success message
//         } catch (error) {
//             console.error(error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(prev => ({ ...prev, partnership: false }));
//         }
//     };

//     const handleCredentialSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(prev => ({ ...prev, credential: true }));
//         const formData = new FormData(e.currentTarget);
//         formData.append('org_name', user.org_name || '');
//         try {
//             const res = await api.issueCredential(formData);
//             setCredentialResult(res.credential);
//             alert(res.message);
//         } catch (error) {
//             console.error(error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(prev => ({ ...prev, credential: false }));
//         }
//     };
    
//     const StatCard = ({ icon, title, value, colorClass }: { icon: React.ReactNode, title: string, value: number, colorClass: string }) => (
//         <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-center">
//             <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 ${colorClass}`}>
//                 {icon}
//             </div>
//             <p className="text-4xl font-bold text-white">{value}</p>
//             <h5 className="text-lg text-gray-400">{title}</h5>
//         </div>
//     );

//     return (
//         <div className="container mx-auto px-4 py-16 pt-28">
//             <h2 className="text-4xl font-bold text-center mb-4 text-white">{user.org_name} Dashboard</h2>
//             {stats && (
//                 <div className="grid md:grid-cols-4 gap-8 mb-12">
//                    <StatCard icon={<CheckCircle className="text-white"/>} title="Verified" value={stats.verified} colorClass="bg-green-500/50" />
//                    <StatCard icon={<Hourglass className="text-white"/>} title="Pending" value={stats.pending} colorClass="bg-yellow-500/50" />
//                    <StatCard icon={<XCircle className="text-white"/>} title="Rejected" value={stats.rejected} colorClass="bg-red-500/50" />
//                    <StatCard icon={<SearchCheck className="text-white"/>} title="Total Queries" value={stats.trust_score_queries} colorClass="bg-blue-500/50" />
//                 </div>
//             )}
//             <div className="grid md:grid-cols-2 gap-8">
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Submit New Partnership</h4>
//                     <form onSubmit={handlePartnershipSubmit}>
//                          <input type="text" name="partner_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Partner Company/Institute Name" required />
//                          <select name="partnership_type" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" required>
//                             <option value="">Select Partnership Type...</option>
//                             <option>Internship</option>
//                             <option>Certification Program</option>
//                             <option>Joint Research</option>
//                          </select>
//                          <label className="text-gray-400 mb-2 block">Proof Document (PDF, JPG)</label>
//                          <input type="file" name="mou_document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" required />
//                          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.partnership}>
//                             {isLoading.partnership ? 'Submitting...' : 'Submit for Verification'}
//                          </button>
//                     </form>
//                 </div>
//                    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Issue a Verifiable Credential</h4>
//                     <form onSubmit={handleCredentialSubmit}>
//                         <input type="text" name="recipient_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Recipient's Full Name" required />
//                         <input type="text" name="course_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Course or Certificate Title" required />
//                         <label className="text-gray-400 mb-2 block">Certificate File (PDF)</label>
//                         <input type="file" name="certificate_prototype" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" accept=".pdf" required />
//                          <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.credential}>
//                             {isLoading.credential ? 'Issuing...' : 'Issue Credential'}
//                         </button>
//                     </form>
//                 </div>
//             </div>
//             {credentialResult && (
//                 <div className="mt-8 bg-green-900/50 border border-green-700 text-white p-6 rounded-lg">
//                     <h4 className="text-xl font-bold">Credential Issued!</h4>
//                     <p><strong>Recipient:</strong> {credentialResult.recipient_name}</p>
//                     <p><strong>Course:</strong> {credentialResult.course_name}</p>
//                     <p><strong>Credential ID:</strong> <code className="bg-gray-700 p-1 rounded">{credentialResult.credential_id}</code></p>
//                     <a href={`${API_URL}/credentials/verify/${credentialResult.credential_id}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Share Verification Link</a>
//                 </div>
//             )}
//         </div>
//     );
// };

// const Modal = ({ isOpen, onClose, children, title }: { isOpen: boolean, onClose: () => void, children: React.ReactNode, title: string }) => {
//     if (!isOpen) return null;

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
//             <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-md m-4 border border-gray-700">
//                 <div className="flex justify-between items-center mb-4">
//                     <h2 className="text-2xl font-bold text-white">{title}</h2>
//                     <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
//                 </div>
//                 {children}
//             </div>
//         </div>
//     );
// };

// function AppContent() {
//   const [view, setView] = useState('landing');
//   const [activeSection, setActiveSection] = useState('home');
//   const [isLoginModalOpen, setLoginModalOpen] = useState(false);
//   const [isSignupModalOpen, setSignupModalOpen] = useState(false);
//   const [isReportModalOpen, setReportModalOpen] = useState(false);
//   const { login } = useAuth();
  
//     useEffect(() => {
//     if (view !== 'landing') {
//       setActiveSection(''); 
//       return;
//     }

//     const observer = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((entry) => {
//           if (entry.isIntersecting) {
//             setActiveSection(entry.target.id);
//           }
//         });
//       },
//       { rootMargin: '-40% 0px -60% 0px' }
//     );

//     const sections = document.querySelectorAll('#home, #about, #contact');
//     sections.forEach((section) => observer.observe(section));

//     return () => sections.forEach((section) => observer.unobserve(section));
//   }, [view]);

//   const renderContent = () => {
//     switch (view) {
//       case 'student':
//         return <StudentDashboard openReportModal={() => setReportModalOpen(true)} />;
//       case 'organization':
//         return <OrganizationDashboard />;
//       default:
//         return (
//           <>
//             <HomePage setView={setView} />
//             <AboutPage />
//             <ContactPage />
//           </>
//         );
//     }
//   };

//   const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const credentials = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.login(credentials);
//           login(data.user);
//           setLoginModalOpen(false);
//       } catch (error) {
//           console.error("Login API call failed:", error);
//           alert((error as Error).message);
//       }
//   };

//   const handleSignupSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const signupData = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.signup(signupData);
//           alert(data.message);
//           setSignupModalOpen(false);
//       } catch (error) {
//           console.error("Signup API call failed:", error);
//           alert((error as Error).message);
//       }
//   };

//   const handleReportSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const reportData = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.reportClaim(reportData);
//           alert(data.message);
//           setReportModalOpen(false);
//       } catch (error) {
//           console.error("Report claim API call failed:", error);
//           alert((error as Error).message);
//       }
//   };

//   return (
//       <div className="bg-gray-900 min-h-screen text-white font-sans">
//         <Navbar activeSection={activeSection} setView={setView} openLoginModal={() => setLoginModalOpen(true)} openSignupModal={() => setSignupModalOpen(true)} openReportModal={() => setReportModalOpen(true)} />
//         <main>
//           {renderContent()}
//         </main>

//         <Modal isOpen={isLoginModalOpen} onClose={() => setLoginModalOpen(false)} title="Login">
//             <form onSubmit={handleLoginSubmit}>
//                 <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">Login</button>
//             </form>
//         </Modal>

//         <Modal isOpen={isSignupModalOpen} onClose={() => setSignupModalOpen(false)} title="Sign Up">
//             <form onSubmit={handleSignupSubmit}>
//                 <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <select name="role" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4">
//                     <option value="">I am a...</option>
//                     <option value="student">Student</option>
//                     <option value="organization">Organization</option>
//                 </select>
//                 <input name="org_name" type="text" placeholder="Organization Name (if applicable)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 rounded-lg">Sign Up</button>
//             </form>
//         </Modal>

//         <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} title="Report Suspicious Claim">
//             <form onSubmit={handleReportSubmit}>
//                 <input name="company_a" type="text" placeholder="Company / Institute 1" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="company_b" type="text" placeholder="Company / Institute 2 (Optional)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <textarea name="description" placeholder="Why do you suspect this claim?" required rows={4} className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4"></textarea>
//                 <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg">Submit Report</button>
//             </form>
//         </Modal>

//       </div>
//   );
// }


// // --- Main App Component ---
// export default function App() {
//   return (
//     <AuthProvider>
//       <AppContent />
//     </AuthProvider>
//   );
// }

// "use client";
// import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
// import { Shield, User, LogOut, Search, Upload, Flag, Building, GraduationCap, CheckCircle, XCircle, Hourglass, SearchCheck, Menu, X, LayoutDashboard, Settings, Bell, Crown } from 'lucide-react'; // Added Bell and Crown icons
// import { motion } from 'framer-motion';

// // --- Helper Types & Context ---
// interface User {
//   id: number;
//   email: string;
//   role: 'student' | 'organization';
//   org_name?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   login: (userData: User) => void;
//   logout: () => void;
// }

// const AuthContext = createContext<AuthContextType | null>(null);

// const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error("useAuth must be used within an AuthProvider");
//   }
//   return context;
// };

// const AuthProvider = ({ children }: { children: React.ReactNode }) => {
//   const [user, setUser] = useState<User | null>(null);

//   useEffect(() => {
//     const storedUser = sessionStorage.getItem('user');
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//     }
//   }, []);

//   const login = (userData: User) => {
//     setUser(userData);
//     sessionStorage.setItem('user', JSON.stringify(userData));
//   };

//   const logout = () => {
//     setUser(null);
//     sessionStorage.removeItem('user');
//   };

//   return (
//     <AuthContext.Provider value={{ user, login, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };


// // --- API Service (Live) ---
// const API_URL = 'http://127.0.0.1:5000';

// const handleResponse = async (response: Response) => {
//     if (!response.ok) {
//         let errorDetails = `Server error: ${response.status} ${response.statusText}`;
//         try {
//             // Attempt to parse JSON error from server response
//             const errorData = await response.json();
//             errorDetails = errorData.error || errorDetails;
//         } catch (e) {
//             // If JSON parsing fails, it means the server didn't send a JSON error or no body
//             console.error("Failed to parse error response JSON or no response body:", e);
//         }
//         throw new Error(errorDetails);
//     }
//     return response.json();
// };

// const api = {
//   login: async (credentials: any) => {
//     const response = await fetch(`${API_URL}/login`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(credentials),
//     });
//     return handleResponse(response);
//   },
//   signup: async (data: any) => {
//     const response = await fetch(`${API_URL}/signup`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   verifyCollaboration: async (data: any) => {
//     const response = await fetch(`${API_URL}/student/check-collaboration`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   verifyDocument: async (formData: FormData) => {
//     const response = await fetch(`${API_URL}/student/verify-document`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   getTopClaims: async () => {
//     const response = await fetch(`${API_URL}/student/top-claims`);
//     return handleResponse(response);
//   },
//   reportClaim: async (data: any) => {
//       const response = await fetch(`${API_URL}/student/report-claim`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   getOrgStats: async (orgName: string) => {
//     const response = await fetch(`${API_URL}/organization/${orgName}/stats`);
//     return handleResponse(response);
//   },
//   submitPartnership: async (orgName: string, formData: FormData) => {
//     const response = await fetch(`${API_URL}/organization/${orgName}/partnerships`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   issueCredential: async (formData: FormData) => {
//     const response = await fetch(`${API_URL}/organization/credentials/issue`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   // Removed searchCourses from here as it's now static on the frontend.
//   // If you later decide to use a backend for dynamic search, re-add it here.
// };


// // --- Components ---

// const Navbar = ({ activeSection, setView, openLoginModal, openSignupModal, openReportModal }: { activeSection: string, setView: (view: string) => void, openLoginModal: () => void, openSignupModal: () => void, openReportModal: () => void }) => {
//   const { user, logout } = useAuth();
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [isProfileOpen, setIsProfileOpen] = useState(false);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const profileRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const handleScroll = () => setIsScrolled(window.scrollY > 10);
//     const handleClickOutside = (event: MouseEvent) => {
//       if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
//         setIsProfileOpen(false);
//       }
//     };

//     window.addEventListener('scroll', handleScroll);
//     document.addEventListener('mousedown', handleClickOutside);

//     return () => {
//       window.removeEventListener('scroll', handleScroll);
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, []);

//   const handleLogout = () => {
//     logout();
//     setView('landing');
//     setIsProfileOpen(false);
//   };
  
//   const scrollToSection = (sectionId: string) => {
//     const section = document.getElementById(sectionId);
//     if (section) {
//         section.scrollIntoView({ behavior: 'smooth' });
//     }
//   };

//   const handleNavClick = (id: string) => {
//     if (id === 'report') {
//         openReportModal();
//     } else {
//         setView('landing');
//         setTimeout(() => scrollToSection(id), 0);
//     }
//     setIsMenuOpen(false);
//   };

//   const navLinks = [
//     { id: 'home', label: 'Home' },
//     { id: 'about', label: 'About' },
//     { id: 'report', label: 'Report' },
//     { id: 'contact', label: 'Contact' },
//   ];

//   const NavLink = ({ id, label }: { id: string, label: string }) => (
//     <a
//       href={`#${id}`}
//       onClick={(e) => {
//         e.preventDefault();
//         handleNavClick(id);
//       }}
//       className={`relative px-4 py-2 rounded-full text-lg md:text-base transition-colors duration-300 z-10 ${
//           activeSection === id ? 'text-white' : 'text-gray-300 hover:text-white'
//       }`}
//     >
//       {label}
//       {activeSection === id && (
//         <motion.span
//             layoutId="bubble"
//             className="absolute inset-0 bg-white/10 border border-white/20 rounded-full -z-10"
//             transition={{ type: "spring", stiffness: 300, damping: 25 }}
//         />
//       )}
//     </a>
//   );

//   return (
//     <>
//       <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/30 shadow-2xl backdrop-blur-2xl border-b border-white/20' : 'bg-transparent'}`}>
//         <div className="container mx-auto px-4 h-20 flex justify-between items-center">
//           <a href="#home" onClick={(e) => {e.preventDefault(); handleNavClick('home')}} className="flex items-center text-white text-xl font-bold">
//             <Shield className="mr-2 text-yellow-400" />
//             EdVerify
//           </a>
//           <div className="hidden md:flex items-center space-x-2 relative">
//             {navLinks.map(link => <NavLink key={link.id} {...link} />)}
//           </div>
//           <div className="hidden md:flex items-center">
//             {user ? (
//               <div className="relative" ref={profileRef}>
//                 <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center text-gray-300 hover:text-white transition-colors">
//                     Hi, {user.org_name || user.email.split('@')[0]}
//                     <User className="ml-2 h-5 w-5"/>
//                 </button>
//                 {isProfileOpen && (
//                     <div className="absolute right-0 mt-2 w-48 bg-gray-800/90 backdrop-blur-lg border border-gray-700 rounded-lg shadow-lg py-1">
//                         <a href="#" onClick={() => {setView(user.role); setIsProfileOpen(false);}} className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
//                             <LayoutDashboard className="mr-2 h-4 w-4"/> Dashboard
//                         </a>
//                         <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
//                             <Settings className="mr-2 h-4 w-4"/> Settings
//                         </a>
//                         <div className="border-t border-gray-700 my-1"></div>
//                         <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-sm text-red-400 hover:bg-gray-700">
//                            <LogOut className="mr-2 h-4 w-4" /> Logout
//                         </button>
//                     </div>
//                 )}
//               </div>
//             ) : (
//               <div className="space-x-2">
//                     <button onClick={openLoginModal} className="bg-transparent border border-gray-400 text-gray-300 hover:bg-gray-800 hover:border-gray-700 px-4 py-2 rounded-lg transition-colors">Login</button>
//                     <button onClick={openSignupModal} className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-4 py-2 rounded-lg transition-transform hover:scale-105">Sign Up</button>
//               </div>
//             )}
//           </div>
//           <div className="md:hidden">
//             <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white">
//               {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
//             </button>
//           </div>
//         </div>
//       </nav>
      
//       <div className={`md:hidden fixed inset-0 bg-gray-900 bg-opacity-95 z-40 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out`}>
//           <div className="flex flex-col items-center justify-center h-full space-y-8">
//             {navLinks.map(link => <NavLink key={link.id} {...link} />)}
//           </div>
//       </div>
//     </>
//   );
// };

// const HomePage = ({ setView }: { setView: (view: string) => void }) => {
//     const sentenceVariants = {
//         hidden: { opacity: 1 },
//         visible: {
//             opacity: 1,
//             transition: {
//                 staggerChildren: 0.08,
//             },
//         },
//     };

//     const blurLetterVariants = {
//         hidden: { opacity: 0, filter: "blur(8px)" },
//         visible: { opacity: 1, filter: "blur(0px)", transition: { duration: 0.6 } },
//     };

//     const crispLetterVariants = {
//         hidden: { opacity: 0, y: 20 },
//         visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
//     };

//     const line1 = "Stop Guessing.";
//     const line2 = "Start Verifying.";

//     const studentTimeline = [
//         { icon: <Search/>, title: "Search Claim", description: "Look up any internship, course, or partnership." },
//         { icon: <Shield/>, title: "Get Trust Score", description: "Receive an AI-powered score based on verified data." },
//         { icon: <CheckCircle/>, title: "Decide with Confidence", description: "Make career choices based on facts, not fiction." }
//     ];

//     const orgTimeline = [
//         { icon: <Upload/>, title: "Submit Partnership", description: "Upload your MOUs and collaboration documents." },
//         { icon: <Hourglass/>, title: "Get Verified", description: "Our system analyzes and verifies your claims." },
//         { icon: <Building/>, title: "Build Reputation", description: "Showcase your authenticity and attract top talent." }
//     ];

//     const timelineContainerVariants = {
//         hidden: { opacity: 0 },
//         visible: {
//             opacity: 1,
//             transition: { staggerChildren: 0.3 }
//         }
//     };

//     const timelineItemVariants = {
//         hidden: { opacity: 0, x: -20 },
//         visible: { opacity: 1, x: 0, transition: { duration: 0.5 } }
//     };

//     const Timeline = ({ title, items, iconColor }: { title: string, items: any[], iconColor: string }) => (
//         <motion.div variants={timelineContainerVariants}>
//             <h3 className="text-3xl font-bold text-white mb-8 flex items-center">
//                 {title === "Student Flow" ? <GraduationCap className={`mr-3 ${iconColor}`} /> : <Building className={`mr-3 ${iconColor}`} />}
//                 {title}
//             </h3>
//             <div className="relative">
//                 <div className={`absolute left-6 top-0 w-0.5 h-full ${iconColor.replace('text-', 'bg-')} opacity-30`}></div>
//                 {items.map((item, index) => (
//                     <motion.div key={index} variants={timelineItemVariants} className="flex items-start mb-8 relative">
//                         <div className={`z-10 w-12 h-12 rounded-full border-2 ${iconColor.replace('text-', 'border-')} flex items-center justify-center bg-gray-900`}>
//                             {React.cloneElement(item.icon, { className: iconColor })}
//                         </div>
//                         <div className="ml-6">
//                             <h4 className="font-bold text-white text-lg">{item.title}</h4>
//                             <p className="text-gray-400">{item.description}</p>
//                         </div>
//                     </motion.div>
//                 ))}
//             </div>
//         </motion.div>
//     );

//     return (
//         <div id="home" className="pt-20">
//           <header className="text-white text-center p-5 py-20" style={{ background: 'linear-gradient(135deg, rgba(26, 34, 56, 0.8), rgba(18, 24, 40, 0.9))' }}>
//             <motion.h1 
//                 className="text-5xl font-bold mb-2"
//                 variants={sentenceVariants}
//                 initial="hidden"
//                 animate="visible"
//             >
//                 {line1.split("").map((char, index) => (
//                     <motion.span key={char + "-" + index} variants={blurLetterVariants}>
//                         {char}
//                     </motion.span>
//                 ))}
//             </motion.h1>
//              <motion.h1 
//                 className="text-5xl font-bold"
//                 variants={sentenceVariants}
//                 initial="hidden"
//                 animate="visible"
//             >
//                 {line2.split("").map((char, index) => (
//                     <motion.span key={char + "-" + index} variants={crispLetterVariants}>
//                         {char}
//                     </motion.span>
//                 ))}
//             </motion.h1>
//             <p className="text-xl mt-4 text-gray-300">Know the truth behind every internship, certificate, or edtech claim.</p>
//             <div className="mt-8 space-x-4">
//               <button onClick={() => setView('student')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
//                 I'm a Student
//               </button>
//               <button onClick={() => setView('organization')} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
//                 I'm an Organization
//               </button>
//             </div>
//           </header>
//           <motion.section 
//             className="py-20"
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.3 }}
//           >
//             <div className="container mx-auto px-4">
//               <h2 className="text-4xl font-bold text-center mb-16 text-white">How It Works</h2>
//               <div className="grid md:grid-cols-2 gap-16">
//                 <Timeline title="Student Flow" items={studentTimeline} iconColor="text-blue-400" />
//                 <Timeline title="Organization Flow" items={orgTimeline} iconColor="text-green-400" />
//               </div>
//             </div>
//           </motion.section>
//         </div>
//     )
// };

// const AboutPage = () => {
//     const sectionVariants = {
//         hidden: { opacity: 0 },
//         visible: {
//             opacity: 1,
//             transition: {
//                 staggerChildren: 0.3,
//             },
//         },
//     };

//     const textVariants = {
//         hidden: { opacity: 0, y: 20 },
//         visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
//     };

//     const circleVariants = {
//         hidden: { opacity: 0, scale: 0.95 },
//         visible: { opacity: 1, scale: 1, transition: { duration: 0.6 } },
//     };

//     const quoteBarVariants = {
//         hidden: { scaleY: 0, originY: 0 },
//         visible: { scaleY: 1, transition: { duration: 0.5, delay: 0.5 } },
//     };

//     const quoteTextVariants = {
//         hidden: { opacity: 0 },
//         visible: { opacity: 1, transition: { duration: 0.5, delay: 1 } },
//     };
    
//     return (
//         <motion.div 
//             id="about" 
//             className="container mx-auto px-4 py-16 pt-28 text-center"
//             variants={sectionVariants}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.5 }}
//         >
//           <h2 className="text-4xl font-bold text-center mb-12 text-white relative inline-block">
//             About Us
//             <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
//           </h2>
//           <div className="grid md:grid-cols-2 gap-16 items-center text-left mt-16">
//             <motion.div variants={textVariants}>
//               <h3 className="text-3xl font-bold text-white mb-4 tracking-wide">Our Mission</h3>
//               <p className="text-gray-300 mb-12 text-lg">
//                 To build a transparent and trustworthy educational ecosystem by eradicating
//                 misinformation and empowering students and organizations with verifiable data. We
//                 believe every career decision should be made with clarity and confidence.
//               </p>
//               <div className="relative">
//                 <motion.div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" variants={quoteBarVariants}></motion.div>
//                 <motion.div variants={quoteTextVariants}>
//                     <p className="text-gray-400 italic text-lg pl-6">
//                         "Trust is the foundation of progress. We're just laying the bricks."
//                     </p>
//                     <p className="text-gray-500 mt-2 pl-6">— The EdVerify Founders</p>
//                 </motion.div>
//               </div>
//             </motion.div>
//             <motion.div variants={circleVariants} className="flex justify-center items-center">
//                 <div className="w-80 h-80 bg-gray-800/50 border border-blue-500/30 rounded-full flex flex-col justify-center items-center">
//                     <motion.div
//                         animate={{ scale: [1, 1.05, 1] }}
//                         transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
//                     >
//                         <Shield className="text-yellow-400 w-24 h-24" />
//                     </motion.div>
//                     <span className="text-5xl font-bold text-white mt-4">EdVerify</span>
//                 </div>
//             </motion.div>
//           </div>
//         </motion.div>
//     );
// };

// const ContactPage = () => {
//     const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       alert("Thank you for your message! We will get back to you soon.");
//       e.currentTarget.reset();
//     };
//     return (
//       <div id="contact" className="min-h-screen flex flex-col justify-center items-center px-4 py-16">
//         <div className="w-full max-w-2xl text-center">
//             <h2 className="text-4xl font-bold mb-12 text-white relative inline-block">
//                 Get In Touch
//                 <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
//             </h2>
//             <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mt-12 text-left">
//               <form onSubmit={handleSubmit}>
//                 <div className="mb-4">
//                   <label htmlFor="name" className="block text-gray-300 mb-2">Your Name</label>
//                   <input type="text" id="name" name="name" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
//                 </div>
//                 <div className="mb-4">
//                   <label htmlFor="email" className="block text-gray-300 mb-2">Your Email</label>
//                   <input type="email" id="email" name="email" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
//                 </div>
//                 <div className="mb-6">
//                   <label htmlFor="message" className="block text-gray-300 mb-2">Message (Partnership Inquiry, Bug Report, etc.)</label>
//                   <textarea id="message" name="message" rows={5} required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
//                 </div>
//                 <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105">
//                   Send Message
//                 </button>
//               </form>
//             </div>
//         </div>
//       </div>
//     );
// };

// // Static Course Data
// const STATIC_COURSES = [
//   { title: "Python for Everybody Specialization", platform: "Coursera", isPaid: true, price: "$49/month", link: "https://www.coursera.org/specializations/python" },
//   { title: "Python for Data Science and Machine Learning Bootcamp", platform: "Udemy", isPaid: true, price: "$19.99 (discounted)", link: "https://www.udemy.com/course/python-for-data-science-and-machine-learning-bootcamp/" },
//   { title: "Introduction to Python Programming", platform: "freeCodeCamp", isPaid: false, price: "Free", link: "https://www.freecodecamp.org/learn/scientific-computing-with-python/" },
//   { title: "Python Basics for Data Science", platform: "IBM (Coursera)", isPaid: true, price: "$39/month", link: "https://www.coursera.org/learn/python-for-data-science" },
//   { title: "Learn Python", platform: "Codecademy", isPaid: false, price: "Free (basic)", link: "https://www.codecademy.com/learn/learn-python-3" },
//   { title: "Machine Learning Crash Course with TensorFlow APIs", platform: "Google Developers", isPaid: false, price: "Free", link: "https://developers.google.com/machine-learning/crash-course" },
//   { title: "Deep Learning Specialization", platform: "Coursera", isPaid: true, price: "$49/month", link: "https://www.coursera.org/specializations/deep-learning" },
//   { title: "Data Science MicroMasters Program", platform: "edX", isPaid: true, price: "$1200", link: "https://www.edx.org/micromasters/ucsdx-data-science" },
//   { title: "Infosys Springboard - Python Programming", platform: "Infosys Springboard", isPaid: false, price: "Free", link: "https://infyspringboard.onwingspan.com/web/en/app/toc/lex_auth_01297597529452339234" },
//   { title: "Infosys Springboard - Data Science Fundamentals", platform: "Infosys Springboard", isPaid: false, price: "Free", link: "https://infyspringboard.onwingspan.com/web/en/app/toc/lex_auth_01297597529452339234" },
//   { title: "Java Programming Masterclass", platform: "Udemy", isPaid: true, price: "$14.99 (discounted)", link: "https://www.udemy.com/course/java-the-complete-java-developer-course/" },
//   { title: "Web Development Bootcamp", platform: "Udemy", isPaid: true, price: "$16.99 (discounted)", link: "https://www.udemy.com/course/the-web-developer-bootcamp/" },
// ];

// const StudentDashboard = ({ openReportModal }: { openReportModal: () => void }) => {
//     const [results, setResults] = useState<any>(null);
//     const [topClaims, setTopClaims] = useState<any[]>([]);
//     const [isLoading, setIsLoading] = useState(false);
//     const [searchQuery, setSearchQuery] = useState(''); // State for static search input
//     const [staticSearchResults, setStaticSearchResults] = useState<any[]>([]); // State for static search results

//     useEffect(() => {
//         const fetchTopClaims = async () => {
//             try {
//                 const claims = await api.getTopClaims();
//                 setTopClaims(claims);
//             } catch (error) {
//                 console.error("Failed to fetch top claims:", error);
//             }
//         };
//         fetchTopClaims();
//     }, []);

//     const handleCollaborationSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setResults(null);
//         const formData = new FormData(e.currentTarget);
//         const data = {
//             company_a: formData.get('companyA'),
//             company_b: formData.get('companyB'),
//         };
//         try {
//             const res = await api.verifyCollaboration(data);
//             setResults(res);
//         } catch (error) {
//             console.error("Collaboration verification failed:", error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     const handleDocumentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setResults(null);
//         const formData = new FormData(e.currentTarget);
//         try {
//             const res = await api.verifyDocument(formData);
//             setResults(res);
//         } catch (error) {
//             console.error("Document verification failed:", error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     // New handler for static course search
//     const handleStaticCourseSearch = (e: React.FormEvent) => {
//         e.preventDefault();
//         if (!searchQuery.trim()) {
//             setStaticSearchResults([]); // Clear results if search query is empty
//             return;
//         }

//         setIsLoading(true); // Set loading state for visual feedback
//         const lowerCaseQuery = searchQuery.toLowerCase();
//         const filteredCourses = STATIC_COURSES.filter(course =>
//             course.title.toLowerCase().includes(lowerCaseQuery) ||
//             course.platform.toLowerCase().includes(lowerCaseQuery)
//         );

//         setTimeout(() => { // Simulate network delay for better UX
//             setStaticSearchResults(filteredCourses);
//             setIsLoading(false); // Clear loading state
//         }, 500); // 500ms delay
//     };

//     // Handler for the new "Subscribe for Alerts" button
//     const handleSubscribeAlerts = () => {
//         alert("You have successfully subscribed for alerts! We'll notify you of new relevant courses.");
//     };

//     // Handler for the new "Premium for EdVerians" button
//     const handlePremiumForEdVerians = () => {
//         alert("Welcome to EdVerians Premium! More features coming soon.");
//     };

//     return (
//         <div className="container mx-auto px-4 py-16 pt-28">
//             <h2 className="text-4xl font-bold text-center mb-12 text-white">Student Dashboard</h2>
            
//             {/* New Static Course Search Section */}
//             <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mb-8">
//                 <h4 className="text-2xl font-bold text-white mb-4">Search for Courses & Certificates (Static)</h4>
//                 <form onSubmit={handleStaticCourseSearch}>
//                     <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
//                         <input
//                             type="text"
//                             value={searchQuery}
//                             onChange={(e) => setSearchQuery(e.target.value)}
//                             className="flex-grow bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
//                             placeholder="e.g., Python, Machine Learning, Infosys"
//                             required
//                         />
//                         <button
//                             type="submit"
//                             className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center transition-transform hover:scale-105"
//                             disabled={isLoading}
//                         >
//                             <Search className="mr-2" /> {isLoading ? 'Searching...' : 'Search Courses'}
//                         </button>
//                     </div>
//                 </form>
//             </div>
            
//             {/* Display static search results */}
//             {staticSearchResults.length > 0 && (
//                 <div className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h3 className="text-3xl font-bold text-center mb-8 text-white">Static Search Results</h3>
//                     <ul className="space-y-4">
//                         {staticSearchResults.map((course, index) => (
//                             <li key={index} className="bg-gray-700 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center">
//                                 <div className="mb-2 sm:mb-0">
//                                     <h4 className="text-xl font-bold text-white">{course.title}</h4>
//                                     <p className="text-gray-400">Offered by: {course.platform}</p>
//                                     <p className="text-gray-400">Cost: {course.isPaid ? course.price : "Free"}</p>
//                                 </div>
//                                 <a href={course.link} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex-shrink-0">View Course</a>
//                             </li>
//                         ))}
//                     </ul>
//                 </div>
//             )}
//             {staticSearchResults.length === 0 && searchQuery.trim() && !isLoading && (
//                 <div className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl p-8 text-center text-gray-400">
//                     No static courses found for "{searchQuery}". Try "Python" or "Infosys".
//                 </div>
//             )}

//             {/* Existing Dashboard Content (Verify Collaboration, Verify Document, etc.) */}
//             <div className="grid md:grid-cols-2 gap-8 mt-8">
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Verify a Collaboration Claim</h4>
//                     <form onSubmit={handleCollaborationSubmit}>
//                         <input type="text" name="companyA" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 1 (e.g., Google)" required />
//                         <input type="text" name="companyB" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 2 (e.g., Stanford)" required />
//                         <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
//                             <Search className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Collaboration'}
//                         </button>
//                     </form>
//                 </div>
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Verify a Document</h4>
//                     <form onSubmit={handleDocumentSubmit}>
//                         <input type="file" name="document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" accept=".pdf,.png,.jpg,.jpeg" required />
//                         <button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
//                             <Upload className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Document'}
//                         </button>
//                     </form>
//                 </div>
//             </div>

//             {results && (
//                 <div className="mt-12 pt-8 border-t border-gray-700">
//                     <h3 className="text-3xl font-bold text-center mb-8 text-white">Verification Result</h3>
//                     <div className="grid md:grid-cols-3 gap-8">
//                         <div className="flex flex-col items-center justify-center">
//                             <h4 className="text-xl font-bold text-white mb-4">Trust Score</h4>
//                             <div className="relative w-40 h-40">
//                                 <svg className="w-full h-full" viewBox="0 0 36 36">
//                                     <path className="text-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3"></path>
//                                     <path className="text-green-500" strokeDasharray={`${results.trust_score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
//                                 </svg>
//                                 <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-yellow-400">{results.trust_score}</div>
//                             </div>
//                         </div>
//                         <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                             <h4 className="text-2xl font-bold text-white mb-4">AI Summary & Breakdown</h4>
//                             <p className="text-gray-300 mb-4">{results.summary}</p>
//                             <div className="space-y-4 mb-6">
//                                 {results.score_partitions.map((p: any, i: number) => (
//                                     <div key={i}>
//                                         <div className="flex justify-between items-center mb-1">
//                                             <strong className="text-white">{p.name}</strong>
//                                             <span className="text-gray-400">{p.weight}%</span>
//                                         </div>
//                                         <div className="w-full bg-gray-700 rounded-full h-2.5">
//                                             <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${p.weight}%` }}></div>
//                                         </div>
//                                         <small className="text-gray-500">{p.details}</small>
//                                     </div>
//                                 ))}
//                             </div>
//                             <h5 className="text-lg font-bold mt-4 text-white">Sources Used</h5>
//                             <ul className="list-disc list-inside text-blue-400 mt-2">
//                                 {results.sources_used.map((url: string, i: number) => (
//                                     <li key={i}><a href={url} target="_blank" rel="noopener noreferrer" className="hover:underline break-all">{url}</a></li>
//                                 ))}
//                             </ul>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             <div className="grid md:grid-cols-3 gap-8 mt-16">
//                 <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Top 10 Verified Claims</h4>
//                     <ul className="space-y-3">
//                         {topClaims.map((claim, i) => (
//                             <li key={i} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-lg">
//                                 <span className="text-white">{claim.claim_title} & {claim.issuing_org}</span>
//                                 <span className="bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{claim.trust_score}</span>
//                             </li>
//                         ))}
//                     </ul>
//                 </div>
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
//                     <h5 className="text-xl font-bold text-white mb-4">Found a suspicious claim?</h5>
//                     <button onClick={openReportModal} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center">
//                         <Flag className="mr-2" /> Report It
//                     </button>
//                 </div>
//             </div>

//             {/* New Subscribe for Alerts Button and Premium Button */}
//             <div className="mt-16 flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
//                 <button
//                     onClick={handleSubscribeAlerts}
//                     className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-8 rounded-lg flex items-center justify-center transition-transform hover:scale-105 shadow-lg"
//                 >
//                     <Bell className="mr-2 text-gray-900" size={20} /> Subscribe for Alerts
//                 </button>
//                 <button
//                     onClick={handlePremiumForEdVerians}
//                     className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-8 rounded-lg flex items-center justify-center transition-transform hover:scale-105 shadow-lg"
//                 >
//                     <Crown className="mr-2 text-white" size={20} /> Premium for EdVerians
//                 </button>
//             </div>
//         </div>
//     );
// };

// const OrganizationDashboard = () => {
//     const { user } = useAuth();
//     const [stats, setStats] = useState<any>(null);
//     const [credentialResult, setCredentialResult] = useState<any>(null);
//     const [isLoading, setIsLoading] = useState({ partnership: false, credential: false });

//     useEffect(() => {
//         if (user?.role === 'organization' && user.org_name) {
//             const fetchStats = async () => {
//                 try {
//                     const data = await api.getOrgStats(user.org_name!);
//                     setStats(data);
//                 } catch (error) {
//                     console.error("Failed to fetch org stats", error);
//                     alert((error as Error).message);
//                 }
//             };
//             fetchStats();
//         }
//     }, [user]);

//     if (!user || user.role !== 'organization') {
//         return (
//             <div className="container mx-auto px-4 py-16 pt-28 text-center">
//                 <p className="text-2xl text-white">Please log in as an organization to access this dashboard.</p>
//             </div>
//         );
//     }

//     const handlePartnershipSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(prev => ({ ...prev, partnership: true }));
//         const formData = new FormData(e.currentTarget);
//         try {
//             const data = await api.submitPartnership(user.org_name!, formData);
//             alert(data.message);
//             // Optionally refresh stats or show a success message
//         } catch (error) {
//             console.error(error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(prev => ({ ...prev, partnership: false }));
//         }
//     };

//     const handleCredentialSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(prev => ({ ...prev, credential: true }));
//         const formData = new FormData(e.currentTarget);
//         formData.append('org_name', user.org_name || '');
//         try {
//             const res = await api.issueCredential(formData);
//             setCredentialResult(res.credential);
//             alert(res.message);
//         } catch (error) {
//             console.error(error);
//             alert((error as Error).message);
//         } finally {
//             setIsLoading(prev => ({ ...prev, credential: false }));
//         }
//     };
    
//     const StatCard = ({ icon, title, value, colorClass }: { icon: React.ReactNode, title: string, value: number, colorClass: string }) => (
//         <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-center">
//             <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 ${colorClass}`}>
//                 {icon}
//             </div>
//             <p className="text-4xl font-bold text-white">{value}</p>
//             <h5 className="text-lg text-gray-400">{title}</h5>
//         </div>
//     );

//     return (
//         <div className="container mx-auto px-4 py-16 pt-28">
//             <h2 className="text-4xl font-bold text-center mb-4 text-white">{user.org_name} Dashboard</h2>
//             {stats && (
//                 <div className="grid md:grid-cols-4 gap-8 mb-12">
//                    <StatCard icon={<CheckCircle className="text-white"/>} title="Verified" value={stats.verified} colorClass="bg-green-500/50" />
//                    <StatCard icon={<Hourglass className="text-white"/>} title="Pending" value={stats.pending} colorClass="bg-yellow-500/50" />
//                    <StatCard icon={<XCircle className="text-white"/>} title="Rejected" value={stats.rejected} colorClass="bg-red-500/50" />
//                    <StatCard icon={<SearchCheck className="text-white"/>} title="Total Queries" value={stats.trust_score_queries} colorClass="bg-blue-500/50" />
//                 </div>
//             )}
//             <div className="grid md:grid-cols-2 gap-8">
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Submit New Partnership</h4>
//                     <form onSubmit={handlePartnershipSubmit}>
//                          <input type="text" name="partner_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Partner Company/Institute Name" required />
//                          <select name="partnership_type" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" required>
//                             <option value="">Select Partnership Type...</option>
//                             <option>Internship</option>
//                             <option>Certification Program</option>
//                             <option>Joint Research</option>
//                          </select>
//                          <label className="text-gray-400 mb-2 block">Proof Document (PDF, JPG)</label>
//                          <input type="file" name="mou_document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" required />
//                          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.partnership}>
//                             {isLoading.partnership ? 'Submitting...' : 'Submit for Verification'}
//                          </button>
//                     </form>
//                 </div>
//                    <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Issue a Verifiable Credential</h4>
//                     <form onSubmit={handleCredentialSubmit}>
//                         <input type="text" name="recipient_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Recipient's Full Name" required />
//                         <input type="text" name="course_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Course or Certificate Title" required />
//                         <label className="text-gray-400 mb-2 block">Certificate File (PDF)</label>
//                         <input type="file" name="certificate_prototype" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" accept=".pdf" required />
//                          <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.credential}>
//                             {isLoading.credential ? 'Issuing...' : 'Issue Credential'}
//                         </button>
//                     </form>
//                 </div>
//             </div>
//             {credentialResult && (
//                 <div className="mt-8 bg-green-900/50 border border-green-700 text-white p-6 rounded-lg">
//                     <h4 className="text-xl font-bold">Credential Issued!</h4>
//                     <p><strong>Recipient:</strong> {credentialResult.recipient_name}</p>
//                     <p><strong>Course:</strong> {credentialResult.course_name}</p>
//                     <p><strong>Credential ID:</strong> <code className="bg-gray-700 p-1 rounded">{credentialResult.credential_id}</code></p>
//                     <a href={`${API_URL}/credentials/verify/${credentialResult.credential_id}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Share Verification Link</a>
//                 </div>
//             )}
//         </div>
//     );
// };

// const Modal = ({ isOpen, onClose, children, title }: { isOpen: boolean, onClose: () => void, children: React.ReactNode, title: string }) => {
//     if (!isOpen) return null;

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
//             <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-md m-4 border border-gray-700">
//                 <div className="flex justify-between items-center mb-4">
//                     <h2 className="text-2xl font-bold text-white">{title}</h2>
//                     <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
//                 </div>
//                 {children}
//             </div>
//         </div>
//     );
// };

// function AppContent() {
//   const [view, setView] = useState('landing');
//   const [activeSection, setActiveSection] = useState('home');
//   const [isLoginModalOpen, setLoginModalOpen] = useState(false);
//   const [isSignupModalOpen, setSignupModalOpen] = useState(false);
//   const [isReportModalOpen, setReportModalOpen] = useState(false);
//   const { login } = useAuth();
  
//     useEffect(() => {
//     if (view !== 'landing') {
//       setActiveSection(''); 
//       return;
//     }

//     const observer = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((entry) => {
//           if (entry.isIntersecting) {
//             setActiveSection(entry.target.id);
//           }
//         });
//       },
//       { rootMargin: '-40% 0px -60% 0px' }
//     );

//     const sections = document.querySelectorAll('#home, #about, #contact');
//     sections.forEach((section) => observer.observe(section));

//     return () => sections.forEach((section) => observer.unobserve(section));
//   }, [view]);

//   const renderContent = () => {
//     switch (view) {
//       case 'student':
//         return <StudentDashboard openReportModal={() => setReportModalOpen(true)} />;
//       case 'organization':
//         return <OrganizationDashboard />;
//       default:
//         return (
//           <>
//             <HomePage setView={setView} />
//             <AboutPage />
//             <ContactPage />
//           </>
//         );
//     }
//   };

//   const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const credentials = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.login(credentials);
//           login(data.user);
//           setLoginModalOpen(false);
//       } catch (error) {
//           console.error("Login API call failed:", error);
//           alert((error as Error).message);
//       }
//   };

//   const handleSignupSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const signupData = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.signup(signupData);
//           alert(data.message);
//           setSignupModalOpen(false);
//       } catch (error) {
//           console.error("Signup API call failed:", error);
//           alert((error as Error).message);
//       }
//   };

//   const handleReportSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const reportData = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.reportClaim(reportData);
//           alert(data.message);
//           setReportModalOpen(false);
//       } catch (error) {
//           console.error("Report claim API call failed:", error);
//           alert((error as Error).message);
//       }
//   };

//   return (
//       <div className="bg-gray-900 min-h-screen text-white font-sans">
//         <Navbar activeSection={activeSection} setView={setView} openLoginModal={() => setLoginModalOpen(true)} openSignupModal={() => setSignupModalOpen(true)} openReportModal={() => setReportModalOpen(true)} />
//         <main>
//           {renderContent()}
//         </main>

//         <Modal isOpen={isLoginModalOpen} onClose={() => setLoginModalOpen(false)} title="Login">
//             <form onSubmit={handleLoginSubmit}>
//                 <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">Login</button>
//             </form>
//         </Modal>

//         <Modal isOpen={isSignupModalOpen} onClose={() => setSignupModalOpen(false)} title="Sign Up">
//             <form onSubmit={handleSignupSubmit}>
//                 <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <select name="role" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4">
//                     <option value="">I am a...</option>
//                     <option value="student">Student</option>
//                     <option value="organization">Organization</option>
//                 </select>
//                 <input name="org_name" type="text" placeholder="Organization Name (if applicable)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 rounded-lg">Sign Up</button>
//             </form>
//         </Modal>

//         <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} title="Report Suspicious Claim">
//             <form onSubmit={handleReportSubmit}>
//                 <input name="company_a" type="text" placeholder="Company / Institute 1" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="company_b" type="text" placeholder="Company / Institute 2 (Optional)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <textarea name="description" placeholder="Why do you suspect this claim?" required rows={4} className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4"></textarea>
//                 <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg">Submit Report</button>
//             </form>
//         </Modal>

//       </div>
//   );
// }


// // --- Main App Component ---
// export default function App() {
//   return (
//     <AuthProvider>
//       <AppContent />
//     </AuthProvider>
//   );
// }














// "use client";
// import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
// import { Shield, User, LogOut, Search, Upload, Flag, Building, GraduationCap, CheckCircle, XCircle, Hourglass, SearchCheck, Menu, X, LayoutDashboard, Settings, Bell, Crown, HelpCircle } from 'lucide-react'; // Added HelpCircle icon
// import { motion } from 'framer-motion';

// // --- Helper Types & Context ---
// interface User {
//   id: number;
//   email: string;
//   role: 'student' | 'organization';
//   org_name?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   login: (userData: User) => void;
//   logout: () => void;
// }

// const AuthContext = createContext<AuthContextType | null>(null);

// const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error("useAuth must be used within an AuthProvider");
//   }
//   return context;
// };

// const AuthProvider = ({ children }: { children: React.ReactNode }) => {
//   const [user, setUser] = useState<User | null>(null);

//   useEffect(() => {
//     const storedUser = sessionStorage.getItem('user');
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//     }
//   }, []);

//   const login = (userData: User) => {
//     setUser(userData);
//     sessionStorage.setItem('user', JSON.stringify(userData));
//   };

//   const logout = () => {
//     setUser(null);
//     sessionStorage.removeItem('user');
//   };

//   return (
//     <AuthContext.Provider value={{ user, login, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };


// // --- API Service (Live) ---
// const API_URL = 'http://127.0.0.1:5000';

// const handleResponse = async (response: Response) => {
//     if (!response.ok) {
//         let errorDetails = `Server error: ${response.status} ${response.statusText}`;
//         try {
//             // Attempt to parse JSON error from server response
//             const errorData = await response.json();
//             errorDetails = errorData.error || errorDetails;
//         } catch (e) {
//             // If JSON parsing fails, it means the server didn't send a JSON error or no body
//             console.error("Failed to parse error response JSON or no response body:", e);
//         }
//         throw new Error(errorDetails);
//     }
//     return response.json();
// };

// const api = {
//   login: async (credentials: any) => {
//     const response = await fetch(`${API_URL}/login`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(credentials),
//     });
//     return handleResponse(response);
//   },
//   signup: async (data: any) => {
//     const response = await fetch(`${API_URL}/signup`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   verifyCollaboration: async (data: any) => {
//     const response = await fetch(`${API_URL}/student/check-collaboration`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   verifyDocument: async (formData: FormData) => {
//     const response = await fetch(`${API_URL}/student/verify-document`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   getTopClaims: async () => {
//     const response = await fetch(`${API_URL}/student/top-claims`);
//     return handleResponse(response);
//   },
//   reportClaim: async (data: any) => {
//       const response = await fetch(`${API_URL}/student/report-claim`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(data),
//     });
//     return handleResponse(response);
//   },
//   getOrgStats: async (orgName: string) => {
//     const response = await fetch(`${API_URL}/organization/${orgName}/stats`);
//     return handleResponse(response);
//   },
//   submitPartnership: async (orgName: string, formData: FormData) => {
//     const response = await fetch(`${API_URL}/organization/${orgName}/partnerships`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   issueCredential: async (formData: FormData) => {
//     const response = await fetch(`${API_URL}/organization/credentials/issue`, {
//         method: 'POST',
//         body: formData,
//     });
//     return handleResponse(response);
//   },
//   // Removed searchCourses from here as it's now static on the frontend.
//   // If you later decide to use a backend for dynamic search, re-add it here.
// };


// // --- Components ---

// const Navbar = ({ activeSection, setView, openLoginModal, openSignupModal, openReportModal }: { activeSection: string, setView: (view: string) => void, openLoginModal: () => void, openSignupModal: () => void, openReportModal: () => void }) => {
//   const { user, logout } = useAuth();
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [isProfileOpen, setIsProfileOpen] = useState(false);
//   const [isScrolled, setIsScrolled] = useState(false);
//   const profileRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const handleScroll = () => setIsScrolled(window.scrollY > 10);
//     const handleClickOutside = (event: MouseEvent) => {
//       if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
//         setIsProfileOpen(false);
//       }
//     };

//     window.addEventListener('scroll', handleScroll);
//     document.addEventListener('mousedown', handleClickOutside);

//     return () => {
//       window.removeEventListener('scroll', handleScroll);
//       document.removeEventListener('mousedown', handleClickOutside);
//     };
//   }, []);

//   const handleLogout = () => {
//     logout();
//     setView('landing');
//     setIsProfileOpen(false);
//   };
  
//   const scrollToSection = (sectionId: string) => {
//     const section = document.getElementById(sectionId);
//     if (section) {
//         section.scrollIntoView({ behavior: 'smooth' });
//     }
//   };

//   const handleNavClick = (id: string) => {
//     if (id === 'report') {
//         openReportModal();
//     } else {
//         setView('landing');
//         setTimeout(() => scrollToSection(id), 0);
//     }
//     setIsMenuOpen(false);
//   };

//   const navLinks = [
//     { id: 'home', label: 'Home' },
//     { id: 'about', label: 'About' },
//     { id: 'report', label: 'Report' },
//     { id: 'contact', label: 'Contact' },
//   ];

//   const NavLink = ({ id, label }: { id: string, label: string }) => (
//     <a
//       href={`#${id}`}
//       onClick={(e) => {
//         e.preventDefault();
//         handleNavClick(id);
//       }}
//       className={`relative px-4 py-2 rounded-full text-lg md:text-base transition-colors duration-300 z-10 ${
//           activeSection === id ? 'text-white' : 'text-gray-300 hover:text-white'
//       }`}
//     >
//       {label}
//       {activeSection === id && (
//         <motion.span
//             layoutId="bubble"
//             className="absolute inset-0 bg-white/10 border border-white/20 rounded-full -z-10"
//             transition={{ type: "spring", stiffness: 300, damping: 25 }}
//         />
//       )}
//     </a>
//   );

//   return (
//     <>
//       <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/30 shadow-2xl backdrop-blur-2xl border-b border-white/20' : 'bg-transparent'}`}>
//         <div className="container mx-auto px-4 h-20 flex justify-between items-center">
//           <a href="#home" onClick={(e) => {e.preventDefault(); handleNavClick('home')}} className="flex items-center text-white text-xl font-bold">
//             <Shield className="mr-2 text-yellow-400" />
//             EdVerify
//           </a>
//           <div className="hidden md:flex items-center space-x-2 relative">
//             {navLinks.map(link => <NavLink key={link.id} {...link} />)}
//           </div>
//           <div className="hidden md:flex items-center">
//             {user ? (
//               <div className="relative" ref={profileRef}>
//                 <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center text-gray-300 hover:text-white transition-colors">
//                     Hi, {user.org_name || user.email.split('@')[0]}
//                     <User className="ml-2 h-5 w-5"/>
//                 </button>
//                 {isProfileOpen && (
//                     <div className="absolute right-0 mt-2 w-48 bg-gray-800/90 backdrop-blur-lg border border-gray-700 rounded-lg shadow-lg py-1">
//                         <a href="#" onClick={() => {setView(user.role); setIsProfileOpen(false);}} className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
//                             <LayoutDashboard className="mr-2 h-4 w-4"/> Dashboard
//                         </a>
//                         <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
//                             <Settings className="mr-2 h-4 w-4"/> Settings
//                         </a>
//                         <div className="border-t border-gray-700 my-1"></div>
//                         <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-sm text-red-400 hover:bg-gray-700">
//                            <LogOut className="mr-2 h-4 w-4" /> Logout
//                         </button>
//                     </div>
//                 )}
//               </div>
//             ) : (
//               <div className="space-x-2">
//                     <button onClick={openLoginModal} className="bg-transparent border border-gray-400 text-gray-300 hover:bg-gray-800 hover:border-gray-700 px-4 py-2 rounded-lg transition-colors">Login</button>
//                     <button onClick={openSignupModal} className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-4 py-2 rounded-lg transition-transform hover:scale-105">Sign Up</button>
//               </div>
//             )}
//           </div>
//           <div className="md:hidden">
//             <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white">
//               {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
//             </button>
//           </div>
//         </div>
//       </nav>
      
//       <div className={`md:hidden fixed inset-0 bg-gray-900 bg-opacity-95 z-40 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out`}>
//           <div className="flex flex-col items-center justify-center h-full space-y-8">
//             {navLinks.map(link => <NavLink key={link.id} {...link} />)}
//           </div>
//       </div>
//     </>
//   );
// };

// const HomePage = ({ setView }: { setView: (view: string) => void }) => {
//     const sentenceVariants = {
//         hidden: { opacity: 1 },
//         visible: {
//             opacity: 1,
//             transition: {
//                 staggerChildren: 0.08,
//             },
//         },
//     };

//     const blurLetterVariants = {
//         hidden: { opacity: 0, filter: "blur(8px)" },
//         visible: { opacity: 1, filter: "blur(0px)", transition: { duration: 0.6 } },
//     };

//     const crispLetterVariants = {
//         hidden: { opacity: 0, y: 20 },
//         visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
//     };

//     const line1 = "Stop Guessing.";
//     const line2 = "Start Verifying.";

//     const studentTimeline = [
//         { icon: <Search/>, title: "Search Claim", description: "Look up any internship, course, or partnership." },
//         { icon: <Shield/>, title: "Get Trust Score", description: "Receive an AI-powered score based on verified data." },
//         { icon: <CheckCircle/>, title: "Decide with Confidence", description: "Make career choices based on facts, not fiction." }
//     ];

//     const orgTimeline = [
//         { icon: <Upload/>, title: "Submit Partnership", description: "Upload your MOUs and collaboration documents." },
//         { icon: <Hourglass/>, title: "Get Verified", description: "Our system analyzes and verifies your claims." },
//         { icon: <Building/>, title: "Build Reputation", description: "Showcase your authenticity and attract top talent." }
//     ];

//     const timelineContainerVariants = {
//         hidden: { opacity: 0 },
//         visible: {
//             opacity: 1,
//             transition: { staggerChildren: 0.3 }
//         }
//     };

//     const timelineItemVariants = {
//         hidden: { opacity: 0, x: -20 },
//         visible: { opacity: 1, x: 0, transition: { duration: 0.5 } }
//     };

//     const Timeline = ({ title, items, iconColor }: { title: string, items: any[], iconColor: string }) => (
//         <motion.div variants={timelineContainerVariants}>
//             <h3 className="text-3xl font-bold text-white mb-8 flex items-center">
//                 {title === "Student Flow" ? <GraduationCap className={`mr-3 ${iconColor}`} /> : <Building className={`mr-3 ${iconColor}`} />}
//                 {title}
//             </h3>
//             <div className="relative">
//                 <div className={`absolute left-6 top-0 w-0.5 h-full ${iconColor.replace('text-', 'bg-')} opacity-30`}></div>
//                 {items.map((item, index) => (
//                     <motion.div key={index} variants={timelineItemVariants} className="flex items-start mb-8 relative">
//                         <div className={`z-10 w-12 h-12 rounded-full border-2 ${iconColor.replace('text-', 'border-')} flex items-center justify-center bg-gray-900`}>
//                             {React.cloneElement(item.icon, { className: iconColor })}
//                         </div>
//                         <div className="ml-6">
//                             <h4 className="font-bold text-white text-lg">{item.title}</h4>
//                             <p className="text-gray-400">{item.description}</p>
//                         </div>
//                     </motion.div>
//                 ))}
//             </div>
//         </motion.div>
//     );

//     return (
//         <div id="home" className="pt-20">
//           <header className="text-white text-center p-5 py-20" style={{ background: 'linear-gradient(135deg, rgba(26, 34, 56, 0.8), rgba(18, 24, 40, 0.9))' }}>
//             <motion.h1 
//                 className="text-5xl font-bold mb-2"
//                 variants={sentenceVariants}
//                 initial="hidden"
//                 animate="visible"
//             >
//                 {line1.split("").map((char, index) => (
//                     <motion.span key={char + "-" + index} variants={blurLetterVariants}>
//                         {char}
//                     </motion.span>
//                 ))}
//             </motion.h1>
//              <motion.h1 
//                 className="text-5xl font-bold"
//                 variants={sentenceVariants}
//                 initial="hidden"
//                 animate="visible"
//             >
//                 {line2.split("").map((char, index) => (
//                     <motion.span key={char + "-" + index} variants={crispLetterVariants}>
//                         {char}
//                     </motion.span>
//                 ))}
//             </motion.h1>
//             <p className="text-xl mt-4 text-gray-300">Know the truth behind every internship, certificate, or edtech claim.</p>
//             <div className="mt-8 space-x-4">
//               <button onClick={() => setView('student')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
//                 I'm a Student
//               </button>
//               <button onClick={() => setView('organization')} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
//                 I'm an Organization
//               </button>
//             </div>
//           </header>
//           <motion.section 
//             className="py-20"
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.3 }}
//           >
//             <div className="container mx-auto px-4">
//               <h2 className="text-4xl font-bold text-center mb-16 text-white">How It Works</h2>
//               <div className="grid md:grid-cols-2 gap-16">
//                 <Timeline title="Student Flow" items={studentTimeline} iconColor="text-blue-400" />
//                 <Timeline title="Organization Flow" items={orgTimeline} iconColor="text-green-400" />
//               </div>
//             </div>
//           </motion.section>
//         </div>
//     )
// };

// const AboutPage = () => {
//     const sectionVariants = {
//         hidden: { opacity: 0 },
//         visible: {
//             opacity: 1,
//             transition: {
//                 staggerChildren: 0.3,
//             },
//         },
//     };

//     const textVariants = {
//         hidden: { opacity: 0, y: 20 },
//         visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
//     };

//     const circleVariants = {
//         hidden: { opacity: 0, scale: 0.95 },
//         visible: { opacity: 1, scale: 1, transition: { duration: 0.6 } },
//     };

//     const quoteBarVariants = {
//         hidden: { scaleY: 0, originY: 0 },
//         visible: { scaleY: 1, transition: { duration: 0.5, delay: 0.5 } },
//     };

//     const quoteTextVariants = {
//         hidden: { opacity: 0 },
//         visible: { opacity: 1, transition: { duration: 0.5, delay: 1 } },
//     };
    
//     return (
//         <motion.div 
//             id="about" 
//             className="container mx-auto px-4 py-16 pt-28 text-center"
//             variants={sectionVariants}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.5 }}
//         >
//           <h2 className="text-4xl font-bold text-center mb-12 text-white relative inline-block">
//             About Us
//             <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
//           </h2>
//           <div className="grid md:grid-cols-2 gap-16 items-center text-left mt-16">
//             <motion.div variants={textVariants}>
//               <h3 className="text-3xl font-bold text-white mb-4 tracking-wide">Our Mission</h3>
//               <p className="text-gray-300 mb-12 text-lg">
//                 To build a transparent and trustworthy educational ecosystem by eradicating
//                 misinformation and empowering students and organizations with verifiable data. We
//                 believe every career decision should be made with clarity and confidence.
//               </p>
//               <div className="relative">
//                 <motion.div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" variants={quoteBarVariants}></motion.div>
//                 <motion.div variants={quoteTextVariants}>
//                     <p className="text-gray-400 italic text-lg pl-6">
//                         "Trust is the foundation of progress. We're just laying the bricks."
//                     </p>
//                     <p className="text-gray-500 mt-2 pl-6">— The EdVerify Founders</p>
//                 </motion.div>
//               </div>
//             </motion.div>
//             <motion.div variants={circleVariants} className="flex justify-center items-center">
//                 <div className="w-80 h-80 bg-gray-800/50 border border-blue-500/30 rounded-full flex flex-col justify-center items-center">
//                     <motion.div
//                         animate={{ scale: [1, 1.05, 1] }}
//                         transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
//                     >
//                         <Shield className="text-yellow-400 w-24 h-24" />
//                     </motion.div>
//                     <span className="text-5xl font-bold text-white mt-4">EdVerify</span>
//                 </div>
//             </motion.div>
//           </div>
//         </motion.div>
//     );
// };

// const ContactPage = () => {
//     const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       // Replaced alert with a custom message display or modal for better UX
//       // For this example, I'll just log to console, but in a real app, you'd show a success message.
//       console.log("Message sent!");
//       e.currentTarget.reset();
//     };
//     return (
//       <div id="contact" className="min-h-screen flex flex-col justify-center items-center px-4 py-16">
//         <div className="w-full max-w-2xl text-center">
//             <h2 className="text-4xl font-bold mb-12 text-white relative inline-block">
//                 Get In Touch
//                 <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
//             </h2>
//             <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mt-12 text-left">
//               <form onSubmit={handleSubmit}>
//                 <div className="mb-4">
//                   <label htmlFor="name" className="block text-gray-300 mb-2">Your Name</label>
//                   <input type="text" id="name" name="name" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
//                 </div>
//                 <div className="mb-4">
//                   <label htmlFor="email" className="block text-gray-300 mb-2">Your Email</label>
//                   <input type="email" id="email" name="email" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
//                 </div>
//                 <div className="mb-6">
//                   <label htmlFor="message" className="block text-gray-300 mb-2">Message (Partnership Inquiry, Bug Report, etc.)</label>
//                   <textarea id="message" name="message" rows={5} required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
//                 </div>
//                 <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105">
//                   Send Message
//                 </button>
//               </form>
//             </div>
//         </div>
//       </div>
//     );
// };

// // Static Course Data
// const STATIC_COURSES = [
//   { title: "Python for Everybody Specialization", platform: "Coursera", isPaid: true, price: "$49/month", link: "https://www.coursera.org/specializations/python" },
//   { title: "Python for Data Science and Machine Learning Bootcamp", platform: "Udemy", isPaid: true, price: "$19.99 (discounted)", link: "https://www.udemy.com/course/python-for-data-science-and-machine-learning-bootcamp/" },
//   { title: "Introduction to Python Programming", platform: "freeCodeCamp", isPaid: false, price: "Free", link: "https://www.freecodecamp.org/learn/scientific-computing-with-python/" },
//   { title: "Python Basics for Data Science", platform: "IBM (Coursera)", isPaid: true, price: "$39/month", link: "https://www.coursera.org/learn/python-for-data-science" },
//   { title: "Learn Python", platform: "Codecademy", isPaid: false, price: "Free (basic)", link: "https://www.codecademy.com/learn/learn-python-3" },
//   { title: "Machine Learning Crash Course with TensorFlow APIs", platform: "Google Developers", isPaid: false, price: "Free", link: "https://developers.google.com/machine-learning/crash-course" },
//   { title: "Deep Learning Specialization", platform: "Coursera", isPaid: true, price: "$49/month", link: "https://www.coursera.org/specializations/deep-learning" },
//   { title: "Data Science MicroMasters Program", platform: "edX", isPaid: true, price: "$1200", link: "https://www.edx.org/micromasters/ucsdx-data-science" },
//   { title: "Infosys Springboard - Python Programming", platform: "Infosys Springboard", isPaid: false, price: "Free", link: "https://infyspringboard.onwingspan.com/web/en/app/toc/lex_auth_01297597529452339234" },
//   { title: "Infosys Springboard - Data Science Fundamentals", platform: "Infosys Springboard", isPaid: false, price: "Free", link: "https://infyspringboard.onwingspan.com/web/en/app/toc/lex_auth_01297597529452339234" },
//   { title: "Java Programming Masterclass", platform: "Udemy", isPaid: true, price: "$14.99 (discounted)", link: "https://www.udemy.com/course/java-the-complete-java-developer-course/" },
//   { title: "Web Development Bootcamp", platform: "Udemy", isPaid: true, price: "$16.99 (discounted)", link: "https://www.udemy.com/course/the-web-developer-bootcamp/" },
// ];

// const StudentDashboard = ({ openReportModal }: { openReportModal: () => void }) => {
//     const [results, setResults] = useState<any>(null);
//     const [topClaims, setTopClaims] = useState<any[]>([]);
//     const [isLoading, setIsLoading] = useState(false);
//     const [searchQuery, setSearchQuery] = useState(''); // State for static search input
//     const [staticSearchResults, setStaticSearchResults] = useState<any[]>([]); // State for static search results
//     const [isHelpModalOpen, setHelpModalOpen] = useState(false); // State for help modal

//     useEffect(() => {
//         const fetchTopClaims = async () => {
//             try {
//                 const claims = await api.getTopClaims();
//                 setTopClaims(claims);
//             } catch (error) {
//                 console.error("Failed to fetch top claims:", error);
//             }
//         };
//         fetchTopClaims();
//     }, []);

//     const handleCollaborationSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setResults(null);
//         const formData = new FormData(e.currentTarget);
//         const data = {
//             company_a: formData.get('companyA'),
//             company_b: formData.get('companyB'),
//         };
//         try {
//             const res = await api.verifyCollaboration(data);
//             setResults(res);
//         } catch (error) {
//             console.error("Collaboration verification failed:", error);
//             // Replaced alert with a custom message display or modal for better UX
//             // For this example, I'll just log to console, but in a real app, you'd show an error message.
//             console.error((error as Error).message);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     const handleDocumentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(true);
//         setResults(null);
//         const formData = new FormData(e.currentTarget);
//         try {
//             const res = await api.verifyDocument(formData);
//             setResults(res);
//         } catch (error) {
//             console.error("Document verification failed:", error);
//             // Replaced alert with a custom message display or modal for better UX
//             console.error((error as Error).message);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     // New handler for static course search
//     const handleStaticCourseSearch = (e: React.FormEvent) => {
//         e.preventDefault();
//         if (!searchQuery.trim()) {
//             setStaticSearchResults([]); // Clear results if search query is empty
//             return;
//         }

//         setIsLoading(true); // Set loading state for visual feedback
//         const lowerCaseQuery = searchQuery.toLowerCase();
//         const filteredCourses = STATIC_COURSES.filter(course =>
//             course.title.toLowerCase().includes(lowerCaseQuery) ||
//             course.platform.toLowerCase().includes(lowerCaseQuery)
//         );

//         setTimeout(() => { // Simulate network delay for better UX
//             setStaticSearchResults(filteredCourses);
//             setIsLoading(false); // Clear loading state
//         }, 500); // 500ms delay
//     };

//     // Handler for the new "Subscribe for Alerts" button
//     const handleSubscribeAlerts = () => {
//         // Replaced alert with a custom message display or modal for better UX
//         console.log("Subscribed for alerts!");
//     };

//     // Handler for the new "Premium for EdVerians" button
//     const handlePremiumForEdVerians = () => {
//         // Replaced alert with a custom message display or modal for better UX
//         console.log("Welcome to EdVerians Premium!");
//     };

//     const studentWorkflowSteps = [
//         { icon: <Search size={24} className="text-blue-400" />, title: "Search Claim", description: "Look up any internship, course, or partnership." },
//         { icon: <Shield size={24} className="text-yellow-400" />, title: "Get Trust Score", description: "Receive an AI-powered score based on verified data." },
//         { icon: <CheckCircle size={24} className="text-green-400" />, title: "Decide with Confidence", description: "Make career choices based on facts, not fiction." }
//     ];

//     return (
//         <div className="container mx-auto px-4 py-16 pt-28">
//             <div className="flex justify-between items-center mb-12">
//                 <h2 className="text-4xl font-bold text-white">Student Dashboard</h2>
//                 <button
//                     onClick={() => setHelpModalOpen(true)}
//                     className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center transition-transform hover:scale-105"
//                 >
//                     <HelpCircle className="mr-2" size={20} /> Help
//                 </button>
//             </div>
            
//             {/* New Static Course Search Section */}
//             <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mb-8">
//                 <h4 className="text-2xl font-bold text-white mb-4">Search for Courses & Certificates (Static)</h4>
//                 <form onSubmit={handleStaticCourseSearch}>
//                     <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
//                         <input
//                             type="text"
//                             value={searchQuery}
//                             onChange={(e) => setSearchQuery(e.target.value)}
//                             className="flex-grow bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
//                             placeholder="e.g., Python, Machine Learning, Infosys"
//                             required
//                         />
//                         <button
//                             type="submit"
//                             className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center transition-transform hover:scale-105"
//                             disabled={isLoading}
//                         >
//                             <Search className="mr-2" /> {isLoading ? 'Searching...' : 'Search Courses'}
//                         </button>
//                     </div>
//                 </form>
//             </div>
            
//             {/* Display static search results */}
//             {staticSearchResults.length > 0 && (
//                 <div className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h3 className="text-3xl font-bold text-center mb-8 text-white">Static Search Results</h3>
//                     <ul className="space-y-4">
//                         {staticSearchResults.map((course, index) => (
//                             <li key={index} className="bg-gray-700 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center">
//                                 <div className="mb-2 sm:mb-0">
//                                     <h4 className="text-xl font-bold text-white">{course.title}</h4>
//                                     <p className="text-gray-400">Offered by: {course.platform}</p>
//                                     <p className="text-gray-400">Cost: {course.isPaid ? course.price : "Free"}</p>
//                                 </div>
//                                 <a href={course.link} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex-shrink-0">View Course</a>
//                             </li>
//                         ))}
//                     </ul>
//                 </div>
//             )}
//             {staticSearchResults.length === 0 && searchQuery.trim() && !isLoading && (
//                 <div className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl p-8 text-center text-gray-400">
//                     No static courses found for "{searchQuery}". Try "Python" or "Infosys".
//                 </div>
//             )}

//             {/* Existing Dashboard Content (Verify Collaboration, Verify Document, etc.) */}
//             <div className="grid md:grid-cols-2 gap-8 mt-8">
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Verify a Collaboration Claim</h4>
//                     <form onSubmit={handleCollaborationSubmit}>
//                         <input type="text" name="companyA" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 1 (e.g., Google)" required />
//                         <input type="text" name="companyB" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 2 (e.g., Stanford)" required />
//                         <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
//                             <Search className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Collaboration'}
//                         </button>
//                     </form>
//                 </div>
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Verify a Document</h4>
//                     <form onSubmit={handleDocumentSubmit}>
//                         <input type="file" name="document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" accept=".pdf,.png,.jpg,.jpeg" required />
//                         <button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
//                             <Upload className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Document'}
//                         </button>
//                     </form>
//                 </div>
//             </div>

//             {results && (
//                 <div className="mt-12 pt-8 border-t border-gray-700">
//                     <h3 className="text-3xl font-bold text-center mb-8 text-white">Verification Result</h3>
//                     <div className="grid md:grid-cols-3 gap-8">
//                         <div className="flex flex-col items-center justify-center">
//                             <h4 className="text-xl font-bold text-white mb-4">Trust Score</h4>
//                             <div className="relative w-40 h-40">
//                                 <svg className="w-full h-full" viewBox="0 0 36 36">
//                                     <path className="text-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3"></path>
//                                     <path className="text-green-500" strokeDasharray={`${results.trust_score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
//                                 </svg>
//                                 <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-yellow-400">{results.trust_score}</div>
//                             </div>
//                         </div>
//                         <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                             <h4 className="text-2xl font-bold text-white mb-4">AI Summary & Breakdown</h4>
//                             <p className="text-gray-300 mb-4">{results.summary}</p>
//                             <div className="space-y-4 mb-6">
//                                 {results.score_partitions.map((p: any, i: number) => (
//                                     <div key={i}>
//                                         <div className="flex justify-between items-center mb-1">
//                                             <strong className="text-white">{p.name}</strong>
//                                             <span className="text-gray-400">{p.weight}%</span>
//                                         </div>
//                                         <div className="w-full bg-gray-700 rounded-full h-2.5">
//                                             <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${p.weight}%` }}></div>
//                                         </div>
//                                         <small className="text-gray-500">{p.details}</small>
//                                     </div>
//                                 ))}
//                             </div>
//                             <h5 className="text-lg font-bold mt-4 text-white">Sources Used</h5>
//                             <ul className="list-disc list-inside text-blue-400 mt-2">
//                                 {results.sources_used.map((url: string, i: number) => (
//                                     <li key={i}><a href={url} target="_blank" rel="noopener noreferrer" className="hover:underline break-all">{url}</a></li>
//                                 ))}
//                             </ul>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             <div className="grid md:grid-cols-3 gap-8 mt-16">
//                 <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Top 10 Verified Claims</h4>
//                     <ul className="space-y-3">
//                         {topClaims.map((claim, i) => (
//                             <li key={i} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-lg">
//                                 <span className="text-white">{claim.claim_title} & {claim.issuing_org}</span>
//                                 <span className="bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{claim.trust_score}</span>
//                             </li>
//                         ))}
//                     </ul>
//                 </div>
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
//                     <h5 className="text-xl font-bold text-white mb-4">Found a suspicious claim?</h5>
//                     <button onClick={openReportModal} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center">
//                         <Flag className="mr-2" /> Report It
//                     </button>
//                 </div>
//             </div>

//             {/* New Subscribe for Alerts Button and Premium Button */}
//             <div className="mt-16 flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
//                 <button
//                     onClick={handleSubscribeAlerts}
//                     className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-8 rounded-lg flex items-center justify-center transition-transform hover:scale-105 shadow-lg"
//                 >
//                     <Bell className="mr-2 text-gray-900" size={20} /> Subscribe for Alerts
//                 </button>
//                 <button
//                     onClick={handlePremiumForEdVerians}
//                     className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-8 rounded-lg flex items-center justify-center transition-transform hover:scale-105 shadow-lg"
//                 >
//                     <Crown className="mr-2 text-white" size={20} /> Premium for EdVerians
//                 </button>
//             </div>

//             {/* Help Modal */}
//             <Modal isOpen={isHelpModalOpen} onClose={() => setHelpModalOpen(false)} title="Student Workflow">
//                 <div className="space-y-6">
//                     {studentWorkflowSteps.map((step, index) => (
//                         <div key={index} className="flex items-start">
//                             <div className="flex-shrink-0 mr-4">
//                                 {step.icon}
//                             </div>
//                             <div>
//                                 <h4 className="font-bold text-white text-lg">{step.title}</h4>
//                                 <p className="text-gray-400">{step.description}</p>
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             </Modal>
//         </div>
//     );
// };

// const OrganizationDashboard = () => {
//     const { user } = useAuth();
//     const [stats, setStats] = useState<any>(null);
//     const [credentialResult, setCredentialResult] = useState<any>(null);
//     const [isLoading, setIsLoading] = useState({ partnership: false, credential: false });

//     useEffect(() => {
//         if (user?.role === 'organization' && user.org_name) {
//             const fetchStats = async () => {
//                 try {
//                     const data = await api.getOrgStats(user.org_name!);
//                     setStats(data);
//                 } catch (error) {
//                     console.error("Failed to fetch org stats", error);
//                     // Replaced alert with a custom message display or modal for better UX
//                     console.error((error as Error).message);
//                 }
//             };
//             fetchStats();
//         }
//     }, [user]);

//     if (!user || user.role !== 'organization') {
//         return (
//             <div className="container mx-auto px-4 py-16 pt-28 text-center">
//                 <p className="text-2xl text-white">Please log in as an organization to access this dashboard.</p>
//             </div>
//         );
//     }

//     const handlePartnershipSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(prev => ({ ...prev, partnership: true }));
//         const formData = new FormData(e.currentTarget);
//         try {
//             const data = await api.submitPartnership(user.org_name!, formData);
//             // Replaced alert with a custom message display or modal for better UX
//             console.log(data.message);
//             // Optionally refresh stats or show a success message
//         } catch (error) {
//             console.error(error);
//             // Replaced alert with a custom message display or modal for better UX
//             console.error((error as Error).message);
//         } finally {
//             setIsLoading(prev => ({ ...prev, partnership: false }));
//         }
//     };

//     const handleCredentialSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         setIsLoading(prev => ({ ...prev, credential: true }));
//         const formData = new FormData(e.currentTarget);
//         formData.append('org_name', user.org_name || '');
//         try {
//             const res = await api.issueCredential(formData);
//             setCredentialResult(res.credential);
//             // Replaced alert with a custom message display or modal for better UX
//             console.log(res.message);
//         } catch (error) {
//             console.error(error);
//             // Replaced alert with a custom message display or modal for better UX
//             console.error((error as Error).message);
//         } finally {
//             setIsLoading(prev => ({ ...prev, credential: false }));
//         }
//     };
    
//     const StatCard = ({ icon, title, value, colorClass }: { icon: React.ReactNode, title: string, value: number, colorClass: string }) => (
//         <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-center">
//             <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 ${colorClass}`}>
//                 {icon}
//             </div>
//             <p className="text-4xl font-bold text-white">{value}</p>
//             <h5 className="text-lg text-gray-400">{title}</h5>
//         </div>
//     );

//     return (
//         <div className="container mx-auto px-4 py-16 pt-28">
//             <h2 className="text-4xl font-bold text-center mb-4 text-white">{user.org_name} Dashboard</h2>
//             {stats && (
//                 <div className="grid md:grid-cols-4 gap-8 mb-12">
//                    <StatCard icon={<CheckCircle className="text-white"/>} title="Verified" value={stats.verified} colorClass="bg-green-500/50" />
//                    <StatCard icon={<Hourglass className="text-white"/>} title="Pending" value={stats.pending} colorClass="bg-yellow-500/50" />
//                    <StatCard icon={<XCircle className="text-white"/>} title="Rejected" value={stats.rejected} colorClass="bg-red-500/50" />
//                    <StatCard icon={<SearchCheck className="text-white"/>} title="Total Queries" value={stats.trust_score_queries} colorClass="bg-blue-500/50" />
//                 </div>
//             )}
//             <div className="grid md:grid-cols-2 gap-8">
//                 <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Submit New Partnership</h4>
//                     <form onSubmit={handlePartnershipSubmit}>
//                            <input type="text" name="partner_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Partner Company/Institute Name" required />
//                            <select name="partnership_type" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" required>
//                                 <option value="">Select Partnership Type...</option>
//                                 <option>Internship</option>
//                                 <option>Certification Program</option>
//                                 <option>Joint Research</option>
//                            </select>
//                            <label className="text-gray-400 mb-2 block">Proof Document (PDF, JPG)</label>
//                            <input type="file" name="mou_document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" required />
//                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.partnership}>
//                                {isLoading.partnership ? 'Submitting...' : 'Submit for Verification'}
//                            </button>
//                     </form>
//                 </div>
//                     <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
//                     <h4 className="text-2xl font-bold text-white mb-4">Issue a Verifiable Credential</h4>
//                     <form onSubmit={handleCredentialSubmit}>
//                         <input type="text" name="recipient_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Recipient's Full Name" required />
//                         <input type="text" name="course_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Course or Certificate Title" required />
//                         <label className="text-gray-400 mb-2 block">Certificate File (PDF)</label>
//                         <input type="file" name="certificate_prototype" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" accept=".pdf" required />
//                            <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.credential}>
//                                {isLoading.credential ? 'Issuing...' : 'Issue Credential'}
//                            </button>
//                     </form>
//                 </div>
//             </div>
//             {credentialResult && (
//                 <div className="mt-8 bg-green-900/50 border border-green-700 text-white p-6 rounded-lg">
//                     <h4 className="text-xl font-bold">Credential Issued!</h4>
//                     <p><strong>Recipient:</strong> {credentialResult.recipient_name}</p>
//                     <p><strong>Course:</strong> {credentialResult.course_name}</p>
//                     <p><strong>Credential ID:</strong> <code className="bg-gray-700 p-1 rounded">{credentialResult.credential_id}</code></p>
//                     <a href={`${API_URL}/credentials/verify/${credentialResult.credential_id}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Share Verification Link</a>
//                 </div>
//             )}
//         </div>
//     );
// };

// const Modal = ({ isOpen, onClose, children, title }: { isOpen: boolean, onClose: () => void, children: React.ReactNode, title: string }) => {
//     if (!isOpen) return null;

//     return (
//         <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
//             <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-md m-4 border border-gray-700">
//                 <div className="flex justify-between items-center mb-4">
//                     <h2 className="text-2xl font-bold text-white">{title}</h2>
//                     <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
//                 </div>
//                 {children}
//             </div>
//         </div>
//     );
// };

// function AppContent() {
//   const [view, setView] = useState('landing');
//   const [activeSection, setActiveSection] = useState('home');
//   const [isLoginModalOpen, setLoginModalOpen] = useState(false);
//   const [isSignupModalOpen, setSignupModalOpen] = useState(false);
//   const [isReportModalOpen, setReportModalOpen] = useState(false);
//   const { login } = useAuth();
  
//     useEffect(() => {
//     if (view !== 'landing') {
//       setActiveSection(''); 
//       return;
//     }

//     const observer = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((entry) => {
//           if (entry.isIntersecting) {
//             setActiveSection(entry.target.id);
//           }
//         });
//       },
//       { rootMargin: '-40% 0px -60% 0px' }
//     );

//     const sections = document.querySelectorAll('#home, #about, #contact');
//     sections.forEach((section) => observer.observe(section));

//     return () => sections.forEach((section) => observer.unobserve(section));
//   }, [view]);

//   const renderContent = () => {
//     switch (view) {
//       case 'student':
//         return <StudentDashboard openReportModal={() => setReportModalOpen(true)} />;
//       case 'organization':
//         return <OrganizationDashboard />;
//       default:
//         return (
//           <>
//             <HomePage setView={setView} />
//             <AboutPage />
//             <ContactPage />
//           </>
//         );
//     }
//   };

//   const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const credentials = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.login(credentials);
//           login(data.user);
//           setLoginModalOpen(false);
//       } catch (error) {
//           console.error("Login API call failed:", error);
//           // Replaced alert with a custom message display or modal for better UX
//           console.error((error as Error).message);
//       }
//   };

//   const handleSignupSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const signupData = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.signup(signupData);
//           // Replaced alert with a custom message display or modal for better UX
//           console.log(data.message);
//           setSignupModalOpen(false);
//       } catch (error) {
//           console.error("Signup API call failed:", error);
//           // Replaced alert with a custom message display or modal for better UX
//           console.error((error as Error).message);
//       }
//   };

//   const handleReportSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//       e.preventDefault();
//       const formData = new FormData(e.currentTarget);
//       const reportData = Object.fromEntries(formData.entries());
//       try {
//           const data = await api.reportClaim(reportData);
//           // Replaced alert with a custom message display or modal for better UX
//           console.log(data.message);
//           setReportModalOpen(false);
//       } catch (error) {
//           console.error("Report claim API call failed:", error);
//           // Replaced alert with a custom message display or modal for better UX
//           console.error((error as Error).message);
//       }
//   };

//   return (
//       <div className="bg-gray-900 min-h-screen text-white font-sans">
//         <Navbar activeSection={activeSection} setView={setView} openLoginModal={() => setLoginModalOpen(true)} openSignupModal={() => setSignupModalOpen(true)} openReportModal={() => setReportModalOpen(true)} />
//         <main>
//           {renderContent()}
//         </main>

//         <Modal isOpen={isLoginModalOpen} onClose={() => setLoginModalOpen(false)} title="Login">
//             <form onSubmit={handleLoginSubmit}>
//                 <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">Login</button>
//             </form>
//         </Modal>

//         <Modal isOpen={isSignupModalOpen} onClose={() => setSignupModalOpen(false)} title="Sign Up">
//             <form onSubmit={handleSignupSubmit}>
//                 <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <select name="role" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4">
//                     <option value="">I am a...</option>
//                     <option value="student">Student</option>
//                     <option value="organization">Organization</option>
//                 </select>
//                 <input name="org_name" type="text" placeholder="Organization Name (if applicable)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 rounded-lg">Sign Up</button>
//             </form>
//         </Modal>

//         <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} title="Report Suspicious Claim">
//             <form onSubmit={handleReportSubmit}>
//                 <input name="company_a" type="text" placeholder="Company / Institute 1" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <input name="company_b" type="text" placeholder="Company / Institute 2 (Optional)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
//                 <textarea name="description" placeholder="Why do you suspect this claim?" required rows={4} className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4"></textarea>
//                 <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg">Submit Report</button>
//             </form>
//         </Modal>

//       </div>
//   );
// }


// // --- Main App Component ---
// export default function App() {
//   return (
//     <AuthProvider>
//       <AppContent />
//     </AuthProvider>
//   );
// }

























//old+new

"use client";
import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
import { Shield, User, LogOut, Search, Upload, Flag, Building, GraduationCap, CheckCircle, XCircle, Hourglass, SearchCheck, Menu, X, LayoutDashboard, Settings, Bell, Crown, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';

// --- Helper Types & Context ---
interface User {
  id: number;
  email: string;
  role: 'student' | 'organization';
  org_name?: string;
}

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    sessionStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};


// --- API Service (Live) ---
const API_URL = 'http://127.0.0.1:5000';

const handleResponse = async (response: Response) => {
    if (!response.ok) {
        let errorDetails = `Server error: ${response.status} ${response.statusText}`;
        try {
            // Attempt to parse JSON error from server response
            const errorData = await response.json();
            errorDetails = errorData.error || errorDetails;
        } catch (e) {
            // If JSON parsing fails, it means the server didn't send a JSON error or no body
            console.error("Failed to parse error response JSON or no response body:", e);
        }
        throw new Error(errorDetails);
    }
    return response.json();
};

const api = {
  login: async (credentials: any) => {
    const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
    });
    return handleResponse(response);
  },
  signup: async (data: any) => {
    const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return handleResponse(response);
  },
  verifyCollaboration: async (data: any) => {
    const response = await fetch(`${API_URL}/student/check-collaboration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return handleResponse(response);
  },
  verifyDocument: async (formData: FormData) => {
    const response = await fetch(`${API_URL}/student/verify-document`, {
        method: 'POST',
        body: formData,
    });
    return handleResponse(response);
  },
  getTopClaims: async () => {
    const response = await fetch(`${API_URL}/student/top-claims`);
    return handleResponse(response);
  },
  reportClaim: async (data: any) => {
      const response = await fetch(`${API_URL}/student/report-claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return handleResponse(response);
  },
  getOrgStats: async (orgName: string) => {
    const response = await fetch(`${API_URL}/organization/${orgName}/stats`);
    return handleResponse(response);
  },
  submitPartnership: async (orgName: string, formData: FormData) => {
    const response = await fetch(`${API_URL}/organization/${orgName}/partnerships`, {
        method: 'POST',
        body: formData,
    });
    return handleResponse(response);
  },
  getOrgPartnerships: async (orgName: string) => { // New API call for fetching all partnerships
    const response = await fetch(`${API_URL}/organization/${orgName}/partnerships`);
    return handleResponse(response);
  },
  getOrgPartnershipDetail: async (orgName: string, partnershipId: number) => { // New API call for fetching single partnership
    const response = await fetch(`${API_URL}/organization/${orgName}/partnership/${partnershipId}`);
    return handleResponse(response);
  },
  issueCredential: async (formData: FormData) => {
    const response = await fetch(`${API_URL}/organization/credentials/issue`, {
        method: 'POST',
        body: formData,
    });
    return handleResponse(response);
  },
  getBadgeInfo: async (partner1: string, partner2: string) => { // New API call for badge info
    const response = await fetch(`${API_URL}/api/badge/${encodeURIComponent(partner1)}/${encodeURIComponent(partner2)}`);
    return handleResponse(response);
  }
};


// --- Components ---

const Navbar = ({ activeSection, setView, openLoginModal, openSignupModal, openReportModal }: { activeSection: string, setView: (view: string) => void, openLoginModal: () => void, openSignupModal: () => void, openReportModal: () => void }) => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setView('landing');
    setIsProfileOpen(false);
  };
  
  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNavClick = (id: string) => {
    if (id === 'report') {
        openReportModal();
    } else {
        setView('landing');
        setTimeout(() => scrollToSection(id), 0);
    }
    setIsMenuOpen(false);
  };

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'report', label: 'Report' },
    { id: 'contact', label: 'Contact' },
  ];

  const NavLink = ({ id, label }: { id: string, label: string }) => (
    <a
      href={`#${id}`}
      onClick={(e) => {
        e.preventDefault();
        handleNavClick(id);
      }}
      className={`relative px-4 py-2 rounded-full text-lg md:text-base transition-colors duration-300 z-10 ${
          activeSection === id ? 'text-white' : 'text-gray-300 hover:text-white'
      }`}
    >
      {label}
      {activeSection === id && (
        <motion.span
            layoutId="bubble"
            className="absolute inset-0 bg-white/10 border border-white/20 rounded-full -z-10"
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
        />
      )}
    </a>
  );

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/30 shadow-2xl backdrop-blur-2xl border-b border-white/20' : 'bg-transparent'}`}>
        <div className="container mx-auto px-4 h-20 flex justify-between items-center">
          <a href="#home" onClick={(e) => {e.preventDefault(); handleNavClick('home')}} className="flex items-center text-white text-xl font-bold">
            <Shield className="mr-2 text-yellow-400" />
            EdVerify
          </a>
          <div className="hidden md:flex items-center space-x-2 relative">
            {navLinks.map(link => <NavLink key={link.id} {...link} />)}
          </div>
          <div className="hidden md:flex items-center">
            {user ? (
              <div className="relative" ref={profileRef}>
                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center text-gray-300 hover:text-white transition-colors">
                    Hi, {user.org_name || user.email.split('@')[0]}
                    <User className="ml-2 h-5 w-5"/>
                </button>
                {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-gray-800/90 backdrop-blur-lg border border-gray-700 rounded-lg shadow-lg py-1">
                        <a href="#" onClick={() => {setView(user.role); setIsProfileOpen(false);}} className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
                            <LayoutDashboard className="mr-2 h-4 w-4"/> Dashboard
                        </a>
                        <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">
                            <Settings className="mr-2 h-4 w-4"/> Settings
                        </a>
                        <div className="border-t border-gray-700 my-1"></div>
                        <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-sm text-red-400 hover:bg-gray-700">
                           <LogOut className="mr-2 h-4 w-4" /> Logout
                        </button>
                    </div>
                )}
              </div>
            ) : (
              <div className="space-x-2">
                    <button onClick={openLoginModal} className="bg-transparent border border-gray-400 text-gray-300 hover:bg-gray-800 hover:border-gray-700 px-4 py-2 rounded-lg transition-colors">Login</button>
                    <button onClick={openSignupModal} className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-4 py-2 rounded-lg transition-transform hover:scale-105">Sign Up</button>
              </div>
            )}
          </div>
          <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white">
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </nav>
      
      <div className={`md:hidden fixed inset-0 bg-gray-900 bg-opacity-95 z-40 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out`}>
          <div className="flex flex-col items-center justify-center h-full space-y-8">
            {navLinks.map(link => <NavLink key={link.id} {...link} />)}
          </div>
      </div>
    </>
  );
};

const HomePage = ({ setView }: { setView: (view: string) => void }) => {
    const sentenceVariants = {
        hidden: { opacity: 1 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.08,
            },
        },
    };

    const blurLetterVariants = {
        hidden: { opacity: 0, filter: "blur(8px)" },
        visible: { opacity: 1, filter: "blur(0px)", transition: { duration: 0.6 } },
    };

    const crispLetterVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    };

    const line1 = "Trust and Authenticity.";
    const line2 = "In Every Oppurtunity.";

    const studentTimeline = [
        { icon: <Search/>, title: "Search Claim", description: "Look up any internship, course, or partnership." },
        { icon: <Shield/>, title: "Get Trust Score", description: "Receive an AI-powered score based on verified data." },
        { icon: <CheckCircle/>, title: "Decide with Confidence", description: "Make career choices based on facts, not fiction." }
    ];

    const orgTimeline = [
        { icon: <Upload/>, title: "Submit Partnership", description: "Upload your MOUs and collaboration documents." },
        { icon: <Hourglass/>, title: "Get Verified", description: "Our system analyzes and verifies your claims." },
        { icon: <Building/>, title: "Build Reputation", description: "Showcase your authenticity and attract top talent." }
    ];

    const timelineContainerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.3 }
        }
    };

    const timelineItemVariants = {
        hidden: { opacity: 0, x: -20 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.5 } }
    };

    const Timeline = ({ title, items, iconColor }: { title: string, items: any[], iconColor: string }) => (
        <motion.div variants={timelineContainerVariants}>
            <h3 className="text-3xl font-bold text-white mb-8 flex items-center">
                {title === "Student Flow" ? <GraduationCap className={`mr-3 ${iconColor}`} /> : <Building className={`mr-3 ${iconColor}`} />}
                {title}
            </h3>
            <div className="relative">
                <div className={`absolute left-6 top-0 w-0.5 h-full ${iconColor.replace('text-', 'bg-')} opacity-30`}></div>
                {items.map((item, index) => (
                    <motion.div key={index} variants={timelineItemVariants} className="flex items-start mb-8 relative">
                        <div className={`z-10 w-12 h-12 rounded-full border-2 ${iconColor.replace('text-', 'border-')} flex items-center justify-center bg-gray-900`}>
                            {React.cloneElement(item.icon, { className: iconColor })}
                        </div>
                        <div className="ml-6">
                            <h4 className="font-bold text-white text-lg">{item.title}</h4>
                            <p className="text-gray-400">{item.description}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );

    return (
        <div id="home" className="pt-20">
          <header className="text-white text-center p-5 py-20" style={{ background: 'linear-gradient(135deg, rgba(26, 34, 56, 0.8), rgba(18, 24, 40, 0.9))' }}>
            <motion.h1 
                className="text-5xl font-bold mb-2"
                variants={sentenceVariants}
                initial="hidden"
                animate="visible"
            >
                {line1.split("").map((char, index) => (
                    <motion.span key={char + "-" + index} variants={blurLetterVariants}>
                        {char}
                    </motion.span>
                ))}
            </motion.h1>
             <motion.h1 
                className="text-5xl font-bold"
                variants={sentenceVariants}
                initial="hidden"
                animate="visible"
            >
                {line2.split("").map((char, index) => (
                    <motion.span key={char + "-" + index} variants={crispLetterVariants}>
                        {char}
                    </motion.span>
                ))}
            </motion.h1>
            <p className="text-xl mt-4 text-gray-300">EdVerify is the AI platform for authenticating educational claims, connecting students with legitimate opportunities and organizations with verified talent.

</p>
            <div className="mt-8 space-x-4">
              <button onClick={() => setView('student')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
                I'm a Student
              </button>
              <button onClick={() => setView('organization')} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg text-lg">
                I'm an Organization
              </button>
            </div>
          </header>
          <motion.section 
            className="py-20"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <div className="container mx-auto px-4">
              <h2 className="text-4xl font-bold text-center mb-16 text-white">How It Works</h2>
              <div className="grid md:grid-cols-2 gap-16">
                <Timeline title="Student Flow" items={studentTimeline} iconColor="text-blue-400" />
                <Timeline title="Organization Flow" items={orgTimeline} iconColor="text-green-400" />
              </div>
            </div>
          </motion.section>
        </div>
    )
};

const AboutPage = () => {
    const sectionVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.3,
            },
        },
    };

    const textVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
    };

    const circleVariants = {
        hidden: { opacity: 0, scale: 0.95 },
        visible: { opacity: 1, scale: 1, transition: { duration: 0.6 } },
    };

    const quoteBarVariants = {
        hidden: { scaleY: 0, originY: 0 },
        visible: { scaleY: 1, transition: { duration: 0.5, delay: 0.5 } },
    };

    const quoteTextVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.5, delay: 1 } },
    };
    
    return (
        <motion.div 
            id="about" 
            className="container mx-auto px-4 py-16 pt-28 text-center"
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
        >
          <h2 className="text-4xl font-bold text-center mb-12 text-white relative inline-block">
            About Us
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
          </h2>
          <div className="grid md:grid-cols-2 gap-16 items-center text-left mt-16">
            <motion.div variants={textVariants}>
              <h3 className="text-3xl font-bold text-white mb-4 tracking-wide">Our Mission</h3>
              <p className="text-gray-300 mb-12 text-lg">
              EdVerify is an ethical AI platform developed to combat the trust crisis in digital credentials
               and EdTech collaborations. It addresses the lack of a standardized, real-time verification system 
               that often leads to students being misled by fake certificates and internships. 
               Our AI-powered solution provides an authenticity score and a real-time collaboration checker to verify 
               claims against official registries and public databases. EdVerify creates a more transparent and trustworthy EdTech ecosystem for both students and organizations
              </p>
              <div className="relative">
                <motion.div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" variants={quoteBarVariants}></motion.div>
                <motion.div variants={quoteTextVariants}>
                    <p className="text-gray-400 italic text-lg pl-6">
                        "Trust is the foundation of progress. We're just laying the bricks."
                    </p>
                    <p className="text-gray-500 mt-2 pl-6">— The EdVerify Founders</p>
                </motion.div>
              </div>
            </motion.div>
            
            <motion.div variants={circleVariants} className="flex justify-center items-center">
    <div className="w-80 h-80 bg-gray-800/50 border border-blue-500/30 rounded-full flex flex-col justify-center items-center">
        <img src="/Screenshot 2025-08-07 072051.png" alt="New Badge" className="w-24 h-24" />
        <span className="text-5xl font-bold text-white mt-4">EdVerify</span>
    </div>
</motion.div>
          </div>
        </motion.div>
    );
};

const ContactPage = () => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      // Replaced alert with a custom message display or modal for better UX
      // For this example, I'll just log to console, but in a real app, you'd show a success message.
      console.log("Message sent!");
      e.currentTarget.reset();
    };
    return (
      <div id="contact" className="min-h-screen flex flex-col justify-center items-center px-4 py-16">
        <div className="w-full max-w-2xl text-center">
            <h2 className="text-4xl font-bold mb-12 text-white relative inline-block">
                Get In Touch
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-1 bg-blue-500 rounded-full"></span>
            </h2>
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mt-12 text-left">
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="name" className="block text-gray-300 mb-2">Your Name</label>
                  <input type="text" id="name" name="name" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                <div className="mb-4">
                  <label htmlFor="email" className="block text-gray-300 mb-2">Your Email</label>
                  <input type="email" id="email" name="email" required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                <div className="mb-6">
                  <label htmlFor="message" className="block text-gray-300 mb-2">Message (Partnership Inquiry, Bug Report, etc.)</label>
                  <textarea id="message" name="message" rows={5} required className="w-full bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform hover:scale-105">
                  Send Message
                </button>
              </form>
            </div>
        </div>
      </div>
    );
};

// Static Course Data
const STATIC_COURSES = [
  { title: "Python for Everybody Specialization", platform: "Coursera", isPaid: true, price: "$49/month", link: "https://www.coursera.org/specializations/python" },
  { title: "Python for Data Science and Machine Learning Bootcamp", platform: "Udemy", isPaid: true, price: "$19.99 (discounted)", link: "https://www.udemy.com/course/python-for-data-science-and-machine-learning-bootcamp/" },
  { title: "Introduction to Python Programming", platform: "freeCodeCamp", isPaid: false, price: "Free", link: "https://www.freecodecamp.org/learn/scientific-computing-with-python/" },
  { title: "Python Basics for Data Science", platform: "IBM (Coursera)", isPaid: true, price: "$39/month", link: "https://www.coursera.org/learn/python-for-data-science" },
  { title: "Learn Python", platform: "Codecademy", isPaid: false, price: "Free (basic)", link: "https://www.codecademy.com/learn/learn-python-3" },
  { title: "Machine Learning Crash Course with TensorFlow APIs", platform: "Google Developers", isPaid: false, price: "Free", link: "https://developers.google.com/machine-learning/crash-course" },
  { title: "Deep Learning Specialization", platform: "Coursera", isPaid: true, price: "$49/month", link: "https://www.coursera.org/specializations/deep-learning" },
  { title: "Data Science MicroMasters Program", platform: "edX", isPaid: true, price: "$1200", link: "https://www.edx.org/micromasters/ucsdx-data-science" },
  { title: "Infosys Springboard - Python Programming", platform: "Infosys Springboard", isPaid: false, price: "Free", link: "https://infyspringboard.onwingspan.com/web/en/app/toc/lex_auth_01297597529452339234" },
  { title: "Infosys Springboard - Data Science Fundamentals", platform: "Infosys Springboard", isPaid: false, price: "Free", link: "https://infyspringboard.onwingspan.com/web/en/app/toc/lex_auth_01297597529452339234" },
  { title: "Java Programming Masterclass", platform: "Udemy", isPaid: true, price: "$14.99 (discounted)", link: "https://www.udemy.com/course/java-the-complete-java-developer-course/" },
  { title: "Web Development Bootcamp", platform: "Udemy", isPaid: true, price: "$16.99 (discounted)", link: "https://www.udemy.com/course/the-web-developer-bootcamp/" },
];

const StudentDashboard = ({ openReportModal }: { openReportModal: () => void }) => {
    const [results, setResults] = useState<any>(null);
    const [topClaims, setTopClaims] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState(''); // State for static search input
    const [staticSearchResults, setStaticSearchResults] = useState<any[]>([]); // State for static search results
    const [isHelpModalOpen, setHelpModalOpen] = useState(false); // State for help modal
    const [messageModal, setMessageModal] = useState({ isOpen: false, title: '', message: '' }); // For custom alerts

    // Function to show custom message modal
    const showMessage = (title: string, message: string) => {
        setMessageModal({ isOpen: true, title, message });
    };

    const closeMessageModal = () => {
        setMessageModal({ isOpen: false, title: '', message: '' });
    };

    useEffect(() => {
        const fetchTopClaims = async () => {
            try {
                const claims = await api.getTopClaims();
                setTopClaims(claims);
            } catch (error) {
                console.error("Failed to fetch top claims:", error);
                showMessage("Error", "Failed to fetch top claims.");
            }
        };
        fetchTopClaims();
    }, []);

    const handleCollaborationSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setResults(null);
        const formData = new FormData(e.currentTarget);
        const data = {
            company_a: formData.get('companyA'),
            company_b: formData.get('companyB'),
        };
        try {
            const res = await api.verifyCollaboration(data);
            setResults(res);
        } catch (error) {
            console.error("Collaboration verification failed:", error);
            showMessage("Error", (error as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDocumentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setResults(null);
        const formData = new FormData(e.currentTarget);
        try {
            const res = await api.verifyDocument(formData);
            setResults(res);
        } catch (error) {
            console.error("Document verification failed:", error);
            showMessage("Error", (error as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    // New handler for static course search
    const handleStaticCourseSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim()) {
            setStaticSearchResults([]); // Clear results if search query is empty
            return;
        }

        setIsLoading(true); // Set loading state for visual feedback
        const lowerCaseQuery = searchQuery.toLowerCase();
        const filteredCourses = STATIC_COURSES.filter(course =>
            course.title.toLowerCase().includes(lowerCaseQuery) ||
            course.platform.toLowerCase().includes(lowerCaseQuery)
        );

        setTimeout(() => { // Simulate network delay for better UX
            setStaticSearchResults(filteredCourses);
            setIsLoading(false); // Clear loading state
        }, 500); // 500ms delay
    };

    // Handler for the new "Subscribe for Alerts" button
    const handleSubscribeAlerts = () => {
        showMessage("Subscription", "You have successfully subscribed for alerts! We'll notify you of new relevant courses.");
    };

    // Handler for the new "Premium for EdVerians" button
    const handlePremiumForEdVerians = () => {
        showMessage("Premium", "Welcome to EdVerians Premium! More features coming soon.");
    };

    const studentWorkflowSteps = [
        { icon: <Search size={24} className="text-blue-400" />, title: "Search Claim", description: "Look up any internship, course, or partnership." },
        { icon: <Shield size={24} className="text-yellow-400" />, title: "Get Trust Score", description: "Receive an AI-powered score based on verified data." },
        { icon: <CheckCircle size={24} className="text-green-400" />, title: "Decide with Confidence", description: "Make career choices based on facts, not fiction." }
    ];

    return (
        <div className="container mx-auto px-4 py-16 pt-28">
            <div className="flex justify-between items-center mb-12">
                <h2 className="text-4xl font-bold text-white">Student Dashboard</h2>
                <button
                    onClick={() => setHelpModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center transition-transform hover:scale-105"
                >
                    <HelpCircle className="mr-2" size={20} /> Help
                </button>
            </div>
            
            {/* New Static Course Search Section */}
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mb-8">
                <h4 className="text-2xl font-bold text-white mb-4">Search for Courses & Certificates</h4>
                <form onSubmit={handleStaticCourseSearch}>
                    <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="flex-grow bg-gray-700 text-white p-3 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                            placeholder="e.g., Python, Machine Learning, Infosys"
                            required
                        />
                        <button
                            type="submit"
                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center transition-transform hover:scale-105"
                            disabled={isLoading}
                        >
                            <Search className="mr-2" /> {isLoading ? 'Searching...' : 'Search Courses'}
                        </button>
                    </div>
                </form>
            </div>
            
            {/* Display static search results */}
            {staticSearchResults.length > 0 && (
                <div className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl p-8">
                    <h3 className="text-3xl font-bold text-center mb-8 text-white">Search Results</h3>
                    <ul className="space-y-4">
                        {staticSearchResults.map((course, index) => (
                            <li key={index} className="bg-gray-700 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center">
                                <div className="mb-2 sm:mb-0">
                                    <h4 className="text-xl font-bold text-white">{course.title}</h4>
                                    <p className="text-gray-400">Offered by: {course.platform}</p>
                                    <p className="text-gray-400">Cost: {course.isPaid ? course.price : "Free"}</p>
                                </div>
                                <a href={course.link} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline flex-shrink-0">View Course</a>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {staticSearchResults.length === 0 && searchQuery.trim() && !isLoading && (
                <div className="mt-8 bg-gray-800 border border-gray-700 rounded-2xl p-8 text-center text-gray-400">
                    No static courses found for "{searchQuery}". Try "Python" or "Infosys".
                </div>
            )}

            {/* Existing Dashboard Content (Verify Collaboration, Verify Document, etc.) */}
            <div className="grid md:grid-cols-2 gap-8 mt-8">
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
                    <h4 className="text-2xl font-bold text-white mb-4">Verify a Collaboration Claim</h4>
                    <form onSubmit={handleCollaborationSubmit}>
                        <input type="text" name="companyA" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 1 (e.g., Google)" required />
                        <input type="text" name="companyB" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Company/Institute 2 (e.g., Stanford)" required />
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
                            <Search className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Collaboration'}
                        </button>
                    </form>
                </div>
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
                    <h4 className="text-2xl font-bold text-white mb-4">Verify a Document</h4>
                    <form onSubmit={handleDocumentSubmit}>
                        <input type="file" name="document" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" accept=".pdf,.png,.jpg,.jpeg" required />
                        <button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center" disabled={isLoading}>
                            <Upload className="mr-2" /> {isLoading ? 'Verifying...' : 'Verify Document'}
                        </button>
                    </form>
                </div>
            </div>

            {results && (
                <div className="mt-12 pt-8 border-t border-gray-700">
                    <h3 className="text-3xl font-bold text-center mb-8 text-white">Verification Result</h3>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="flex flex-col items-center justify-center">
                            <h4 className="text-xl font-bold text-white mb-4">Trust Score</h4>
                            <div className="relative w-40 h-40">
                                <svg className="w-full h-full" viewBox="0 0 36 36">
                                    <path className="text-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3"></path>
                                    <path className="text-green-500" strokeDasharray={`${results.trust_score}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-yellow-400">{results.trust_score}</div>
                            </div>
                        </div>
                        <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
                            <h4 className="text-2xl font-bold text-white mb-4">AI Summary & Breakdown</h4>
                            <p className="text-gray-300 mb-4">{results.summary}</p>
                            <div className="space-y-4 mb-6">
                                {results.score_partitions.map((p: any, i: number) => (
                                    <div key={i}>
                                        <div className="flex justify-between items-center mb-1">
                                            <strong className="text-white">{p.name}</strong>
                                            <span className="text-gray-400">{p.weight}%</span>
                                        </div>
                                        <div className="w-full bg-gray-700 rounded-full h-2.5">
                                            <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${p.weight}%` }}></div>
                                        </div>
                                        <small className="text-gray-500">{p.details}</small>
                                    </div>
                                ))}
                            </div>
                            <h5 className="text-lg font-bold mt-4 text-white">Sources Used</h5>
                            <ul className="list-disc list-inside text-blue-400 mt-2">
                                {results.sources_used.map((url: string, i: number) => (
                                    <li key={i}><a href={url} target="_blank" rel="noopener noreferrer" className="hover:underline break-all">{url}</a></li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid md:grid-cols-3 gap-8 mt-16">
                <div className="md:col-span-2 bg-gray-800 border border-gray-700 rounded-2xl p-8">
                    <h4 className="text-2xl font-bold text-white mb-4">Top 10 Verified Claims</h4>
                    <ul className="space-y-3">
                        {topClaims.map((claim, i) => (
                            <li key={i} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-lg">
                                <span className="text-white">{claim.claim_title} & {claim.issuing_org}</span>
                                <span className="bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{claim.trust_score}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
                    <h5 className="text-xl font-bold text-white mb-4">Found a suspicious claim?</h5>
                    <button onClick={openReportModal} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center">
                        <Flag className="mr-2" /> Report It
                    </button>
                </div>
            </div>

            {/* New Subscribe for Alerts Button and Premium Button */}
            <div className="mt-16 flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <button
                    onClick={handleSubscribeAlerts}
                    className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-8 rounded-lg flex items-center justify-center transition-transform hover:scale-105 shadow-lg"
                >
                    <Bell className="mr-2 text-gray-900" size={20} /> Subscribe for Alerts
                </button>
                <button
                    onClick={handlePremiumForEdVerians}
                    className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-8 rounded-lg flex items-center justify-center transition-transform hover:scale-105 shadow-lg"
                >
                    <Crown className="mr-2 text-white" size={20} /> Premium for EdVerians
                </button>
            </div>

            {/* Help Modal */}
            <Modal isOpen={isHelpModalOpen} onClose={() => setHelpModalOpen(false)} title="Student Workflow">
                <div className="space-y-6">
                    {studentWorkflowSteps.map((step, index) => (
                        <div key={index} className="flex items-start">
                            <div className="flex-shrink-0 mr-4">
                                {step.icon}
                            </div>
                            <div>
                                <h4 className="font-bold text-white text-lg">{step.title}</h4>
                                <p className="text-gray-400">{step.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </Modal>

            {/* Global Message Modal */}
            <MessageModal
                isOpen={messageModal.isOpen}
                onClose={closeMessageModal}
                title={messageModal.title}
                message={messageModal.message}
            />
        </div>
    );
};

const OrganizationDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState<any>(null);
    const [partnerships, setPartnerships] = useState<any[]>([]); // New state for partnerships
    const [selectedPartnership, setSelectedPartnership] = useState<any>(null); // New state for selected partnership
    const [isPartnershipDetailsModalOpen, setPartnershipDetailsModalOpen] = useState(false); // New state for modal
    const [credentialResult, setCredentialResult] = useState<any>(null);
    const [isLoading, setIsLoading] = useState({ partnership: false, credential: false, loadingPartnerships: false });
    const [badgePartnerName, setBadgePartnerName] = useState(''); // State for badge partner name input
    const [generatedBadges, setGeneratedBadges] = useState<any[]>([]); // State for generated badges
    const [stampPartnerName, setStampPartnerName] = useState('YourCorp Inc. & Microsoft'); // Initial value for stamp
    const [verificationId, setVerificationId] = useState('EV-XXXXXXXX'); // Initial value for stamp ID
    const [messageModal, setMessageModal] = useState({ isOpen: false, title: '', message: '' }); // For custom alerts

    const partnershipDocumentInputRef = useRef<HTMLInputElement>(null); // Ref for the file input

    // Function to show custom message modal
    const showMessage = (title: string, message: string) => {
        setMessageModal({ isOpen: true, title, message });
    };

    const closeMessageModal = () => {
        setMessageModal({ isOpen: false, title: '', message: '' });
    };

    useEffect(() => {
        if (user?.role === 'organization' && user.org_name) {
            fetchStats();
            loadPartnerships(); // Load partnerships on component mount
        }
    }, [user]);

    const fetchStats = async () => {
        try {
            const data = await api.getOrgStats(user!.org_name!);
            setStats(data);
        } catch (error) {
            console.error("Failed to fetch org stats", error);
            showMessage("Error", (error as Error).message);
        }
    };

    // New function to load partnerships
    const loadPartnerships = async () => {
        setIsLoading(prev => ({ ...prev, loadingPartnerships: true }));
        try {
            const data = await api.getOrgPartnerships(user!.org_name!);
            setPartnerships(data);
        } catch (error) {
            console.error("Failed to load partnerships", error);
            showMessage("Error", "Failed to load partnerships.");
        } finally {
            setIsLoading(prev => ({ ...prev, loadingPartnerships: false }));
        }
    };

    // New function to view partnership details
    const viewPartnership = async (id: number) => {
        try {
            const data = await api.getOrgPartnershipDetail(user!.org_name!, id);
            setSelectedPartnership(data);
            setPartnershipDetailsModalOpen(true);
        } catch (error) {
            console.error("Failed to load partnership details", error);
            showMessage("Error", "Failed to load partnership details.");
        }
    };

    const handlePartnershipSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(prev => ({ ...prev, partnership: true }));
        const formData = new FormData(e.currentTarget);
        
        // Get file from ref
        const file = partnershipDocumentInputRef.current?.files?.[0];
        if (file) {
            formData.append('mou_document', file);
        } else {
            showMessage("Missing File", "Please upload a proof document.");
            setIsLoading(prev => ({ ...prev, partnership: false }));
            return;
        }

        try {
            const data = await api.submitPartnership(user!.org_name!, formData);
            showMessage("Success", data.message);
            fetchStats(); // Refresh stats
            loadPartnerships(); // Refresh the table with new data
            e.currentTarget.reset(); // Reset the form
            if (partnershipDocumentInputRef.current) {
                partnershipDocumentInputRef.current.value = ''; // Clear file input
            }
            setBadgePartnerName(''); // Clear badge partner name input
            setStampPartnerName(`YourCorp Inc. & Microsoft`); // Reset stamp preview
            setVerificationId('EV-XXXXXXXX'); // Reset verification ID
        } catch (error) {
            console.error(error);
            showMessage("Error", (error as Error).message);
        } finally {
            setIsLoading(prev => ({ ...prev, partnership: false }));
        }
    };

    const handleCredentialSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(prev => ({ ...prev, credential: true }));
        const formData = new FormData(e.currentTarget);
        formData.append('org_name', user!.org_name || '');
        try {
            const res = await api.issueCredential(formData);
            setCredentialResult(res.credential);
            showMessage("Success", res.message);
        } catch (error) {
            console.error(error);
            showMessage("Error", (error as Error).message);
        } finally {
            setIsLoading(prev => ({ ...prev, credential: false }));
        }
    };
    
    // New function for badge generation
    const generateDetailedBadge = async () => {
        const partner1 = user!.org_name || 'YourCorp Inc.'; // Use logged-in org name
        const partner2 = badgePartnerName.trim();

        if (!partner2) {
            showMessage("Input Required", 'Please enter a Partner Company/Institute Name first.');
            return;
        }

        try {
            const badgeData = await api.getBadgeInfo(partner1, partner2);

            // Update preview partner name and verification ID
            setStampPartnerName(`${partner1} & ${partner2}`);
            setVerificationId(badgeData.credential_id);

            setGeneratedBadges(prev => [...prev, badgeData]);
        } catch (error) {
            console.error('Failed to fetch badge data', error);
            showMessage("Error", "Failed to generate badge data.");
        }
    };

    if (!user || user.role !== 'organization') {
        return (
            <div className="container mx-auto px-4 py-16 pt-28 text-center">
                <p className="text-2xl text-white">Please log in as an organization to access this dashboard.</p>
            </div>
        );
    }

    const StatCard = ({ icon, title, value, colorClass }: { icon: React.ReactNode, title: string, value: number, colorClass: string }) => (
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-center">
            <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 ${colorClass}`}>
                {icon}
            </div>
            <p className="text-4xl font-bold text-white">{value}</p>
            <h5 className="text-lg text-gray-400">{title}</h5>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-16 pt-28">
            <h2 className="text-4xl font-bold text-center mb-4 text-white">{user.org_name} Dashboard</h2>
            {stats && (
                <div className="grid md:grid-cols-4 gap-8 mb-12">
                   <StatCard icon={<CheckCircle className="text-white"/>} title="Verified" value={stats.verified} colorClass="bg-green-500/50" />
                   <StatCard icon={<Hourglass className="text-white"/>} title="Pending" value={stats.pending} colorClass="bg-yellow-500/50" />
                   <StatCard icon={<XCircle className="text-white"/>} title="Rejected" value={stats.rejected} colorClass="bg-red-500/50" />
                   <StatCard icon={<SearchCheck className="text-white"/>} title="Trust Score Queries" value={stats.trust_score_queries} colorClass="bg-blue-500/50" />
                </div>
            )}
            <div className="grid lg:grid-cols-2 gap-8">
                {/* Submit New Partnership Form */}
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
                    <h4 className="text-2xl font-bold text-white mb-4">Submit New Partnership for Verification</h4>
                    <form onSubmit={handlePartnershipSubmit}>
                         <div className="mb-4">
                            <label htmlFor="partnerName" className="block text-gray-300 mb-2">Partner Company/Institute Name</label>
                            <input type="text" name="partnerName" id="partnerName" className="w-full bg-gray-700 text-white p-3 rounded-lg" required value={badgePartnerName} onChange={(e) => setBadgePartnerName(e.target.value)} />
                         </div>
                         <div className="mb-4">
                            <label htmlFor="partnershipType" className="block text-gray-300 mb-2">Type of Partnership</label>
                            <select name="partnershipType" id="partnershipType" className="w-full bg-gray-700 text-white p-3 rounded-lg" required>
                                <option value="">Select Partnership Type...</option>
                                <option>Internship</option>
                                <option>Certification Program</option>
                                <option>Joint Research</option>
                            </select>
                         </div>
                         <div className="mb-4">
                            <label className="block text-gray-300 mb-2">Upload MoU/Proof Document</label>
                            <input type="file" name="mou_document" ref={partnershipDocumentInputRef} accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" className="w-full bg-gray-700 text-white p-3 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" required />
                         </div>
                         <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.partnership}>
                            {isLoading.partnership ? 'Submitting...' : 'Get EdVerify Stamp'}
                         </button>
                    </form>
                </div>
                
                {/* Manage Submitted Partnerships Table */}
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
                    <h4 className="text-2xl font-bold text-white mb-4">Manage Submitted Partnerships</h4>
                    {isLoading.loadingPartnerships ? (
                        <p className="text-gray-400">Loading partnerships...</p>
                    ) : partnerships.length === 0 ? (
                        <p className="text-gray-400">No partnerships submitted yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full bg-gray-700 rounded-lg overflow-hidden">
                                <thead>
                                    <tr className="bg-gray-600 text-white">
                                        <th className="py-3 px-4 text-left">Partner</th>
                                        <th className="py-3 px-4 text-left">Type</th>
                                        <th className="py-3 px-4 text-left">Status</th>
                                        <th className="py-3 px-4 text-left">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {partnerships.map(p => (
                                        <tr key={p.id} className="border-b border-gray-600 last:border-b-0 hover:bg-gray-600">
                                            <td className="py-3 px-4 text-gray-300">{p.partner_name}</td>
                                            <td className="py-3 px-4 text-gray-300">{p.partnership_type}</td>
                                            <td className="py-3 px-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    p.status === 'Verified' ? 'bg-green-500 text-white' :
                                                    p.status === 'Pending' ? 'bg-yellow-500 text-black' : 'bg-red-500 text-white'
                                                }`}>
                                                    {p.status}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4">
                                                <button onClick={() => viewPartnership(p.id)} className="bg-blue-500 hover:bg-blue-600 text-white text-sm py-1 px-3 rounded-lg">View</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 mt-8">
                {/* Reputation Tools / Generate Badge */}
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
                    <h4 className="text-2xl font-bold text-white mb-4 flex items-center">
                        <Crown className="mr-2 text-yellow-400" /> Reputation Tools
                    </h4>
                    <p className="text-gray-300 mb-4">Add a "Verified by EdVerify" badge to your website to build trust.</p>

                    <h5 className="text-xl font-bold text-white mt-6 mb-3">Generate Your Badge</h5>
                    <button onClick={generateDetailedBadge} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center transition-transform hover:scale-105">
                        Generate Partner Badge
                    </button>

                    <div id="badge-gallery" className="flex flex-col gap-4 mt-6">
                        {generatedBadges.map((badge, index) => (
                            <div key={index} className="generated-badge p-4 bg-gray-700 rounded-lg shadow-md text-white">
                                <div className="flex items-center mb-3">
                                    {/* Placeholder for badge image - replace with actual image if available */}
                                    <Shield className="mr-3 text-yellow-400" size={40} />
                                    <div>
                                        <h5 className="text-lg font-bold">EdVerify Partnership Verified</h5>
                                        <p className="text-sm text-gray-300">Issued by <strong>{badge.issuer}</strong></p>
                                    </div>
                                </div>
                                <div className="text-gray-300 text-sm">
                                    <p><strong>Partner:</strong> {badge.partners.join(' + ')}</p>
                                    <p><strong>Issued On:</strong> {badge.issued_on}</p>
                                    <p><strong>Credential ID:</strong> {badge.credential_id}</p>
                                    <p><strong>Valid Until:</strong> {badge.valid_until}</p>
                                </div>
                                {/* Social share buttons could be added here if needed, similar to old JS */}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Preview Your EdVerify Stamp & Compliance */}
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8">
                    <h4 className="text-2xl font-bold text-white mb-4">Preview Your EdVerify Stamp</h4>
                    <div className="edverify-stamp border-4 border-green-500 text-green-400 p-4 rounded-lg text-center font-mono">
                        <h5 className="text-xl font-bold mb-2">VERIFIED PARTNERSHIP</h5>
                        <strong className="block text-lg mb-1">{stampPartnerName}</strong>
                        <small className="block text-sm">Verification ID: {verificationId}</small>
                    </div>
                    <hr className="my-6 border-gray-700" />
                    <h4 className="text-2xl font-bold text-white mt-2 flex items-center">
                        <Shield className="mr-2 text-blue-400" /> Compliance
                    </h4>
                    <ul className="list-unstyled text-gray-300 mt-4 space-y-2">
                        <li><a href="#" className="hover:underline text-blue-400">Upload Legal/Privacy Policy</a></li>
                        <li><a href="#" className="hover:underline text-blue-400">Data Privacy Agreement</a></li>
                    </ul>
                </div>
            </div>

            {/* Issue Verifiable Credential */}
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 mt-8">
                <h4 className="text-2xl font-bold text-white mb-4">Issue a Verifiable Credential</h4>
                <form onSubmit={handleCredentialSubmit}>
                    <input type="text" name="recipient_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Recipient's Full Name" required />
                    <input type="text" name="course_name" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" placeholder="Course or Certificate Title" required />
                    <label className="text-gray-400 mb-2 block">Certificate File (PDF)</label>
                    <input type="file" name="certificate_prototype" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100" accept=".pdf" required />
                    <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg" disabled={isLoading.credential}>
                        {isLoading.credential ? 'Issuing...' : 'Issue Credential'}
                    </button>
                </form>
            </div>
            {credentialResult && (
                <div className="mt-8 bg-green-900/50 border border-green-700 text-white p-6 rounded-lg">
                    <h4 className="text-xl font-bold">Credential Issued!</h4>
                    <p><strong>Recipient:</strong> {credentialResult.recipient_name}</p>
                    <p><strong>Course:</strong> {credentialResult.course_name}</p>
                    <p><strong>Credential ID:</strong> <code className="bg-gray-700 p-1 rounded">{credentialResult.credential_id}</code></p>
                    <a href={`${API_URL}/credentials/verify/${credentialResult.credential_id}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Share Verification Link</a>
                </div>
            )}

            {/* Partnership Details Modal */}
            <Modal isOpen={isPartnershipDetailsModalOpen} onClose={() => setPartnershipDetailsModalOpen(false)} title="Partnership Details">
                {selectedPartnership ? (
                    <div className="text-gray-300">
                        <p><strong>Partner:</strong> {selectedPartnership.partner_name}</p>
                        <p><strong>Type:</strong> {selectedPartnership.partnership_type}</p>
                        <p><strong>Status:</strong> <span className={`px-2 py-0.5 rounded ${
                            selectedPartnership.status === 'Verified' ? 'bg-green-500' :
                            selectedPartnership.status === 'Pending' ? 'bg-yellow-500 text-black' : 'bg-red-500'
                        }`}>{selectedPartnership.status}</span></p>
                        <p><strong>Submitted:</strong> {new Date(selectedPartnership.created_at).toLocaleDateString()}</p>
                        {selectedPartnership.document_filename && (
                            <p className="mt-4">
                                <a href={`${API_URL}/api/download/${selectedPartnership.document_filename}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                                    View Document
                                </a>
                            </p>
                        )}
                        {selectedPartnership.rejection_reason && (
                            <p className="mt-4 text-red-400"><strong>Rejection Reason:</strong> {selectedPartnership.rejection_reason}</p>
                        )}
                    </div>
                ) : (
                    <p>Loading details...</p>
                )}
            </Modal>

            {/* Global Message Modal */}
            <MessageModal
                isOpen={messageModal.isOpen}
                onClose={closeMessageModal}
                title={messageModal.title}
                message={messageModal.message}
            />
        </div>
    );
};

const Modal = ({ isOpen, onClose, children, title }: { isOpen: boolean, onClose: () => void, children: React.ReactNode, title: string }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
            <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-md m-4 border border-gray-700">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-white">{title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
                </div>
                {children}
            </div>
        </div>
    );
};

// Add MessageModal component
const MessageModal = ({ isOpen, onClose, title, message }: { isOpen: boolean, onClose: () => void, title: string, message: string }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
            <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-md m-4 border border-gray-700">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-white">{title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
                </div>
                <p className="text-gray-300 mb-6">{message}</p>
                <button onClick={onClose} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">Close</button>
            </div>
        </div>
    );
};


function AppContent() {
  const [view, setView] = useState('landing');
  const [activeSection, setActiveSection] = useState('home');
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [isSignupModalOpen, setSignupModalOpen] = useState(false);
  const [isReportModalOpen, setReportModalOpen] = useState(false);
  const { login } = useAuth();
  
    useEffect(() => {
    if (view !== 'landing') {
      setActiveSection(''); 
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -60% 0px' }
    );

    const sections = document.querySelectorAll('#home, #about, #contact');
    sections.forEach((section) => observer.observe(section));

    return () => sections.forEach((section) => observer.unobserve(section));
  }, [view]);

  const renderContent = () => {
    switch (view) {
      case 'student':
        return <StudentDashboard openReportModal={() => setReportModalOpen(true)} />;
      case 'organization':
        return <OrganizationDashboard />;
      default:
        return (
          <>
            <HomePage setView={setView} />
            <AboutPage />
            <ContactPage />
          </>
        );
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const credentials = Object.fromEntries(formData.entries());
      try {
          const data = await api.login(credentials);
          login(data.user);
          setLoginModalOpen(false);
      } catch (error) {
          console.error("Login API call failed:", error);
          // Replaced alert with a custom message display or modal for better UX
          console.error((error as Error).message);
      }
  };

  const handleSignupSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const signupData = Object.fromEntries(formData.entries());
      try {
          const data = await api.signup(signupData);
          // Replaced alert with a custom message display or modal for better UX
          console.log(data.message);
          setSignupModalOpen(false);
      } catch (error) {
          console.error("Signup API call failed:", error);
          // Replaced alert with a custom message display or modal for better UX
          console.error((error as Error).message);
      }
  };

  const handleReportSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const reportData = Object.fromEntries(formData.entries());
      try {
          const data = await api.reportClaim(reportData);
          // Replaced alert with a custom message display or modal for better UX
          console.log(data.message);
          setReportModalOpen(false);
      } catch (error) {
          console.error("Report claim API call failed:", error);
          // Replaced alert with a custom message display or modal for better UX
          console.error((error as Error).message);
      }
  };

  return (
      <div className="bg-gray-900 min-h-screen text-white font-sans">
        <Navbar activeSection={activeSection} setView={setView} openLoginModal={() => setLoginModalOpen(true)} openSignupModal={() => setSignupModalOpen(true)} openReportModal={() => setReportModalOpen(true)} />
        <main>
          {renderContent()}
        </main>

        <Modal isOpen={isLoginModalOpen} onClose={() => setLoginModalOpen(false)} title="Login">
            <form onSubmit={handleLoginSubmit}>
                <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
                <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg">Login</button>
            </form>
        </Modal>

        <Modal isOpen={isSignupModalOpen} onClose={() => setSignupModalOpen(false)} title="Sign Up">
            <form onSubmit={handleSignupSubmit}>
                <input name="email" type="email" placeholder="Email" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
                <input name="password" type="password" placeholder="Password" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
                <select name="role" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4">
                    <option value="">I am a...</option>
                    <option value="student">Student</option>
                    <option value="organization">Organization</option>
                </select>
                <input name="org_name" type="text" placeholder="Organization Name (if applicable)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
                <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 rounded-lg">Sign Up</button>
            </form>
        </Modal>

        <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} title="Report Suspicious Claim">
            <form onSubmit={handleReportSubmit}>
                <input name="company_a" type="text" placeholder="Company / Institute 1" required className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
                <input name="company_b" type="text" placeholder="Company / Institute 2 (Optional)" className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4" />
                <textarea name="description" placeholder="Why do you suspect this claim?" required rows={4} className="w-full bg-gray-700 text-white p-3 rounded-lg mb-4"></textarea>
                <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg">Submit Report</button>
            </form>
        </Modal>

      </div>
  );
}


// --- Main App Component ---
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}





































