import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Toaster, toast } from "sonner";

// --- Components ---

function NavMenu({ setView }: { setView: (view: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);

  const navigate = (view: string) => {
    setView(view);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-md hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-500">
        <svg className="w-6 h-6 text-green-800" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path>
        </svg>
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-20 border border-green-100">
          <a onClick={() => navigate('about')} className="block px-4 py-2 text-green-800 hover:bg-green-50 cursor-pointer">About</a>
          <a onClick={() => navigate('contact')} className="block px-4 py-2 text-green-800 hover:bg-green-50 cursor-pointer">Contact</a>
        </div>
      )}
    </div>
  );
}

function HomePage({ setView }: { setView: (view: string) => void }) {
  return (
    <div className="text-center flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
      <div className="text-[8px] text-green-800">
        <p>॥ विजयते श्रीबालकृष्णः प्रभुः ॥</p>
        <p>॥ श्रीवल्लभविट्ठलेशौ विजयेते ॥</p>
      </div>
      <h1 className="text-4xl md:text-6xl font-bold text-green-800 mt-4">Namo Vṛkṣebhyaḥ</h1>
      <h2 className="text-3xl md:text-5xl font-semibold text-green-700 mt-2 mb-8">Vṛkṣāropaṇa Mahotsava</h2>
      
      <div className="my-8">
        {/* Placeholder for Logo */}
        <div className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center border-4 border-white shadow-md">
          <span className="text-green-500">Logo</span>
        </div>
      </div>

      <div className="flex flex-col gap-6 mt-8">
        <a 
          href="#" 
          onClick={(e) => { e.preventDefault(); toast.info("E-Brochure coming soon!"); }}
          className="px-10 py-5 bg-gradient-to-br from-white to-blue-100 text-blue-800 font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all text-lg border border-blue-200"
        >
          View E-brochure
        </a>
        <button 
          onClick={() => setView('form')}
          className="px-10 py-5 bg-gradient-to-br from-white to-blue-200 text-blue-900 font-bold rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all text-lg border border-blue-300"
        >
          Fill Tree Plantation and Adoption Form
        </button>
      </div>
    </div>
  );
}

function DonationFormPage({ setView }: { setView: (view: string) => void }) {
  const [treesPlanted, setTreesPlanted] = useState(0);
  const [treesAdopted, setTreesAdopted] = useState(0);
  const [adoptionDuration, setAdoptionDuration] = useState(1);
  const [paymentType, setPaymentType] = useState<"full" | "yearly">("full");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [notes, setNotes] = useState("");

  const calculation = useQuery(api.donations.calculateDonation, {
    treesPlanted,
    treesAdopted,
    adoptionDuration
  });

  const createDonation = useMutation(api.donations.createDonation);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!donorName.trim() || !donorEmail.trim()) {
      toast.error("Please enter your name and email");
      return;
    }

    if (!calculation) return;

    try {
      await createDonation({
        donorName: donorName.trim(),
        donorEmail: donorEmail.trim(),
        donorPhone: donorPhone.trim() || undefined,
        treesPlanted,
        treesAdopted,
        adoptionDuration,
        totalAmount: calculation.totalAmount,
        paymentType,
        notes: notes.trim() || undefined
      });

      toast.success("Donation request created successfully! We will contact you shortly.");
      setView('home');
    } catch (error) {
      toast.error("Failed to create donation request");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-green-100 max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-semibold text-green-800">Tree Plantation and Adoption Form</h3>
        <button onClick={() => setView('home')} className="text-gray-500 hover:text-gray-800">&times; Close</button>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Donor Info */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-green-700 mb-2">Your Name *</label>
            <input type="text" value={donorName} onChange={(e) => setDonorName(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-green-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all" placeholder="Enter your full name" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-green-700 mb-2">Your Email *</label>
            <input type="email" value={donorEmail} onChange={(e) => setDonorEmail(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-green-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all" placeholder="Enter your email" required />
          </div>
        </div>

        {/* Calculator */}
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-green-700 mb-2">Trees to Plant</label>
            <input type="number" min="0" value={treesPlanted} onChange={(e) => setTreesPlanted(Math.max(0, parseInt(e.target.value) || 0))} className="w-full px-4 py-3 rounded-lg border border-green-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-700 mb-2">Trees to Adopt</label>
            <input type="number" min="0" value={treesAdopted} onChange={(e) => setTreesAdopted(Math.max(0, parseInt(e.target.value) || 0))} className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all" />
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-700 mb-2">Adoption Duration (Years)</label>
            <input type="number" min="1" max="10" value={adoptionDuration} onChange={(e) => setAdoptionDuration(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))} className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all" />
          </div>
        </div>

        {/* Summary & Submit */}
        {calculation && (calculation.totalAmount > 0) && (
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border border-green-200">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">Summary</h4>
            <div className="space-y-2 text-sm">
              {calculation.breakdown.treesPlanted > 0 && <div className="flex justify-between"><span>Tree Planting Cost</span><span className="font-semibold">₹{calculation.plantingCost}</span></div>}
              {calculation.breakdown.treesAdopted > 0 && <div className="flex justify-between"><span>Tree Adoption Cost</span><span className="font-semibold">₹{calculation.adoptionCost}</span></div>}
              <div className="border-t pt-2 flex justify-between text-lg font-bold text-green-800"><span>Total Amount</span><span>₹{calculation.totalAmount}</span></div>
            </div>
          </div>
        )}
        <button type="submit" disabled={!calculation || calculation.totalAmount === 0} className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white font-semibold py-4 px-6 rounded-lg hover:from-green-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg">Submit Form</button>
      </form>
    </div>
  );
}

function AboutPage() {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-green-100 max-w-3xl mx-auto">
      <h3 className="text-2xl font-semibold text-green-800 mb-4">About Geet Sangeet Sagar Trust</h3>
      <p className="text-gray-700">
        Geet Sangeet Sagar Trust is dedicated to environmental conservation through community-driven tree plantation and adoption programs. Our mission is to restore ecological balance and create a sustainable future for generations to come.
      </p>
    </div>
  );
}

function ContactPage() {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-green-100 max-w-3xl mx-auto">
      <h3 className="text-2xl font-semibold text-green-800 mb-4">Contact Us</h3>
      <p className="text-gray-700">
        For inquiries, please reach out to us at: <a href="mailto:contact@geetsangeetsagar.org" className="text-blue-600 hover:underline">contact@geetsangeetsagar.org</a>
      </p>
    </div>
  );
}

// --- Main App ---

export default function App() {
  const [view, setView] = useState('home');

  const renderView = () => {
    switch (view) {
      case 'form':
        return <DonationFormPage setView={setView} />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'home':
      default:
        return <HomePage setView={setView} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-50 font-sans">
      <header className="bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <a onClick={() => setView('home')} className="cursor-pointer">
            <h1 className="text-xl font-bold text-green-800">Geet Sangeet Sagar Trust</h1>
          </a>
          <NavMenu setView={setView} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {renderView()}
      </main>
      
      <Toaster richColors />
    </div>
  );
}
