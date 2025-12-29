
import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  Wrench,
  Car,
  AlertTriangle,
  CheckCircle2,
  Camera,
  Mic,
  History as HistoryIcon,
  FileText,
  ChevronRight,
  Loader2,
  Trash2,
  Plus,
  Clock,
  Target,
  ExternalLink,
  Search,
  Database,
  ArrowLeft,
  Save,
  Download,
  MapPin,
  Edit2,
  RotateCcw,
  BookOpen,
  ClipboardList,
  Thermometer,
  Activity,
  Wind,
  Repeat
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { VehicleData, ComplaintData, DiagnosisResult, HistoryItem } from './types';
import { generateDiagnosis, transcribeAudio } from './geminiService';

// Komprehensif Database Kendaraan Indonesia (15 Tahun Terakhir)
const CAR_DATABASE: Record<string, Record<string, string[]>> = {
  "Toyota": {
    "Avanza": ["1.3L K3-VE (VVT-i)", "1.5L 3SZ-VE (VVT-i)", "1.3L 1NR-VE (Dual VVT-i)", "1.5L 2NR-VE (Dual VVT-i)"],
    "Innova": ["2.0L 1TR-FE (VVT-i)", "2.5L 2KD-FTV (D-4D Turbo)", "2.4L 2GD-FTV (VNT Turbo)", "2.0L M20A-FKS (Zenix)", "2.0L M20A-FXS (Zenix Hybrid)"],
    "Fortuner": ["2.7L 2TR-FE (Bensin)", "2.5L 2KD-FTV (Diesel Turbo)", "2.4L 2GD-FTV (Diesel VNT)", "2.8L 1GD-FTV (Diesel VNT)"],
    "Calya": ["1.2L 3NR-VE (Dual VVT-i)"],
    "Rush": ["1.5L 3SZ-VE (VVT-i)", "1.5L 2NR-VE (Dual VVT-i)"],
    "Yaris": ["1.5L 1NZ-FE (VVT-i / Bakpao & Lele)", "1.5L 2NR-FE (Dual VVT-i / Joker)"],
    "Agya": ["1.0L 1KR-DE (3-Cyl)", "1.2L 3NR-VE (Dual VVT-i)", "1.2L WA-VE (3-Cyl)"],
    "Raize": ["1.0L 1KR-VET (Turbo)", "1.2L WA-VE"],
    "Vios": ["1.5L 1NZ-FE", "1.5L 2NR-FE"],
    "Corolla Altis": ["1.8L 2ZR-FE", "1.8L 2ZR-FXE (Hybrid)", "2.0L 3ZR-FE"],
    "Camry": ["2.4L 2AZ-FE", "2.5L 2AR-FE", "2.5L A25A-FXS (Hybrid)", "3.5L 2GR-FE (V6)"],
    "Alphard / Vellfire": ["2.4L 2AZ-FE", "2.5L 2AR-FE", "3.5L 2GR-FE (V6)", "2.5L 2AR-FXE (Hybrid)"],
    "C-HR": ["1.8L 2ZR-FBE", "1.8L 2ZR-FXE (Hybrid)"],
    "Sienta": ["1.5L 2NR-FE (Dual VVT-i)"],
    "Land Cruiser": ["4.5L 1VD-FTV (V8 Diesel)", "3.3L F33A-FTV (V6 Diesel)"]
  },
  "Honda": {
    "Brio": ["1.3L L13A (i-VTEC)", "1.2L L12B (i-VTEC)"],
    "Mobilio": ["1.5L L15Z (i-VTEC)"],
    "Jazz": ["1.5L L15A (i-VTEC / GE8)", "1.5L L15Z (i-VTEC / GK5)"],
    "HR-V": ["1.5L L15Z (i-VTEC)", "1.8L R18Z (i-VTEC)", "1.5L L15B (Turbo)"],
    "CR-V": ["2.0L R20A", "2.4L K24Z / K24W", "1.5L L15B (Turbo)", "2.0L i-MMD (Hybrid)"],
    "BR-V": ["1.5L L15Z (i-VTEC / Gen 1)", "1.5L L15ZF (DOHC / Gen 2)"],
    "City": ["1.5L L15A (i-VTEC)", "1.5L L15ZF (DOHC)"],
    "Civic": ["1.8L R18A", "2.0L K20Z", "1.5L L15B (Turbo / Hatchback & RS)", "2.0L K20C (Turbo / Type R)"],
    "Accord": ["2.4L K24W", "1.5L L15B (Turbo)", "2.0L i-MMD (Hybrid)"],
    "Odyssey": ["2.4L K24Z / K24W"],
    "Freed": ["1.5L L15A (i-VTEC)"]
  },
  "Daihatsu": {
    "Xenia": ["1.0L EJ-VE", "1.3L K3-VE", "1.3L 1NR-VE", "1.5L 2NR-VE"],
    "Terios": ["1.5L 3SZ-VE", "1.5L 2NR-VE"],
    "Sigra": ["1.0L 1KR-VE", "1.2L 3NR-VE"],
    "Ayla": ["1.0L 1KR-DE", "1.2L 3NR-VE", "1.2L WA-VE"],
    "Gran Max": ["1.3L K3-DE", "1.5L 3SZ-VE", "1.5L 2NR-VE"],
    "Luxio": ["1.5L 3SZ-VE"],
    "Rocky": ["1.0L 1KR-VET (Turbo)", "1.2L WA-VE"],
    "Sirion": ["1.3L K3-VE", "1.3L 1NR-VE"]
  },
  "Mitsubishi": {
    "Xpander / Cross": ["1.5L 4A91 (MIVEC)"],
    "Pajero Sport": ["2.5L 4D56 (DI-D Turbo)", "2.5L 4D56 (VGT Turbo)", "2.4L 4N15 (MIVEC Turbo Diesel)"],
    "Outlander Sport": ["2.0L 4B11 (MIVEC)"],
    "Mirage": ["1.2L 3A92 (MIVEC)"],
    "Triton": ["2.5L 4D56 Diesel", "2.4L 4N15 MIVEC"],
    "L300": ["2.5L 4D56 (Cyclone Diesel)", "2.3L 4N14 (Euro 4 Diesel)"],
    "Eclipse Cross": ["1.5L 4B40 (Turbo)"]
  },
  "Suzuki": {
    "Ertiga": ["1.4L K14B (VVT)", "1.5L K15B (VVT)", "1.5L K15B (Smart Hybrid)"],
    "XL7": ["1.5L K15B", "1.5L K15B (Smart Hybrid)"],
    "Carry": ["1.5L G15A (Futura)", "1.5L K15B-C (New Carry)"],
    "Jimny": ["1.3L M13A", "1.5L K15B"],
    "Baleno": ["1.4L K14B", "1.5L K15B"],
    "Ignis": ["1.2L K12M"],
    "S-Presso": ["1.0L K10B", "1.0L K10C"],
    "Swift": ["1.5L M15A", "1.4L K14B"],
    "SX4 / S-Cross": ["1.5L M15A"],
    "Karimun Wagon R": ["1.0L K10B"],
    "Grand Vitara": ["2.0L J20A", "2.4L J24B", "1.5L K15C (DualJet Hybrid)"]
  },
  "Nissan": {
    "Grand Livina / Livina": ["1.5L HR15DE", "1.8L MR18DE", "1.5L 4A91 (Mitsubishi Gen)"],
    "Serena": ["2.0L MR20DE (C24/C26)", "2.0L MR20DD (C27)"],
    "X-Trail": ["2.0L MR20DE (T31)", "2.5L QR25DE (T31/T32)", "2.0L MR20DD Hybrid (T32)"],
    "March": ["1.2L HR12DE", "1.5L HR15DE"],
    "Juke": ["1.5L HR15DE"],
    "Navara": ["2.5L YD25DDTi (Diesel)"],
    "Terra": ["2.5L YD25DDTi (Diesel)"],
    "Kicks": ["1.2L HR12DE (e-Power Hybrid)"]
  },
  "Wuling": {
    "Almaz / RS": ["1.5L LJ0 (Turbocharged)", "2.0L LJM20 (Hybrid)"],
    "Cortez": ["1.8L i-VTEC (NA)", "1.5L Turbocharged"],
    "Confero / S": ["1.5L L2B", "1.5L N15"],
    "Air EV": ["Electric Motor 30kW", "Electric Motor 50kW"],
    "Binguo EV": ["Electric Motor 50kW"],
    "Formo": ["1.2L NA"]
  },
  "Hyundai": {
    "Stargazer / X": ["1.5L Smartstream G"],
    "Creta": ["1.5L Smartstream G"],
    "Ioniq 5": ["Standard Range (125kW)", "Long Range (160kW)"],
    "Ioniq 6": ["Dual Motor (239kW)"],
    "Palisade": ["2.2L CRDi (Diesel Turbo)"],
    "Santa Fe": ["2.4L Theta II", "2.2L CRDi (Diesel)", "2.5L Smartstream G"],
    "H-1 / Staria": ["2.4L Theta II", "2.5L A2 CRDi Diesel", "2.2L CRDi Diesel (Staria)"],
    "Kona": ["2.0L Nu (Bensin)", "Electric Motor 100kW", "Electric Motor 150kW"]
  },
  "Mazda": {
    "Mazda 2": ["1.5L MZR", "1.5L Skyactiv-G"],
    "Mazda 3": ["2.0L Skyactiv-G"],
    "CX-5": ["2.0L Skyactiv-G", "2.5L Skyactiv-G"],
    "CX-3": ["1.5L Skyactiv-G", "2.0L Skyactiv-G"],
    "CX-30": ["2.0L Skyactiv-G"],
    "CX-8": ["2.5L Skyactiv-G"],
    "CX-9": ["2.5L Skyactiv-G Turbo"],
    "Biante": ["2.0L MZR LF-VDS", "2.0L Skyactiv-G"]
  },
  "Isuzu": {
    "Panther": ["2.5L 4JA1-L (Direct Injection Turbo)"],
    "Mu-X": ["2.5L 4JK1-TCX", "1.9L RZ4E-TC"],
    "D-Max": ["2.5L 4JK1", "3.0L 4JJ1", "1.9L RZ4E-TC"],
    "Traga": ["2.5L 4JA1-L"]
  },
  "Kia": {
    "Sonet": ["1.5L Smartstream G"],
    "Seltos": ["1.4L Kappa Turbo", "1.5L Diesel CRDi"],
    "Carens": ["1.4L Turbo", "1.5L NA"],
    "Carnival": ["2.2L Smartstream D Diesel"],
    "Picanto": ["1.1L Epsilon", "1.2L Kappa"],
    "Rio": ["1.4L Gamma", "1.4L Kappa"]
  }
};

const MobengLogo: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`flex items-center justify-center ${className}`}>
    <img
      src="https://raw.githubusercontent.com/google-gemini/generative-ai-js/main/docs/logo.png"
      alt="Mobeng AI Logo"
      className="w-10 h-10 object-contain rounded-lg shadow-sm"
      onError={(e) => {
        e.currentTarget.style.display = 'none';
        const parent = e.currentTarget.parentElement;
        if (parent) {
          const fallback = document.createElement('div');
          fallback.className = "w-10 h-10 bg-[#0071BC] rounded-lg flex items-center justify-center";
          fallback.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="12" cy="10" r="3"></circle><path d="M12 21v-8"></path></svg>';
          parent.appendChild(fallback);
        }
      }}
    />
  </div>
);

const App: React.FC = () => {
  const [view, setView] = useState<'main' | 'history'>('main');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isSaved, setIsSaved] = useState(false);

  // UI Control for manual inputs
  const [manualInputs, setManualInputs] = useState({
    make: false,
    model: false,
    engine: false
  });

  const [vehicle, setVehicle] = useState<VehicleData>({
    make: '',
    model: '',
    variant: '',
    engineType: '',
    transmission: 'Automatic',
    mileage: '',
    fuelType: 'Bensin'
  });

  const [complaint, setComplaint] = useState<ComplaintData>({
    description: '',
    whenOccurs: '',
    engineTemp: 'Normal',
    drivingCondition: 'Idle',
    environmentLoad: 'Normal',
    frequency: 'Terus-menerus',
    isReproducible: true,
    hasCheckEngine: false,
    dtcCode: '',
    location: '',
    lastServiceItem: ''
  });

  // Derived options based on hierarchical database
  const modelOptions = useMemo(() => {
    if (!vehicle.make || manualInputs.make) return [];
    return Object.keys(CAR_DATABASE[vehicle.make] || {});
  }, [vehicle.make, manualInputs.make]);

  const engineOptions = useMemo(() => {
    if (!vehicle.make || !vehicle.model || manualInputs.model) return [];
    return CAR_DATABASE[vehicle.make]?.[vehicle.model] || [];
  }, [vehicle.make, vehicle.model, manualInputs.model]);

  const [attachedPhoto, setAttachedPhoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('diagnosis_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  const saveToDatabase = () => {
    if (!diagnosis || isSaved) return;
    const highestProb = Math.max(...diagnosis.potentialCauses.map(c => c.probability));
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      vehicle: { ...vehicle },
      complaint: { ...complaint },
      diagnosis: { ...diagnosis },
      confidence: highestProb
    };
    const updatedHistory = [newItem, ...history];
    setHistory(updatedHistory);
    localStorage.setItem('diagnosis_history', JSON.stringify(updatedHistory));
    setIsSaved(true);
    alert("Berhasil disimpan ke database riwayat Mobeng AI.");
  };

  const loadFromHistory = (item: HistoryItem) => {
    setVehicle(item.vehicle);
    setComplaint(item.complaint);
    setDiagnosis(item.diagnosis);
    setStep(3);
    setView('main');
    setIsSaved(true);
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Hapus item riwayat ini?')) {
      const updatedHistory = history.filter(h => h.id !== id);
      setHistory(updatedHistory);
      localStorage.setItem('diagnosis_history', JSON.stringify(updatedHistory));
    }
  };

  const handleVehicleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setVehicle(prev => {
      const newData = { ...prev, [name]: value };

      // Reset hierarchical dependent fields
      if (name === 'make') {
        newData.model = '';
        newData.engineType = '';
      } else if (name === 'model') {
        newData.engineType = '';
      }
      return newData;
    });
  };

  const toggleManual = (field: 'make' | 'model' | 'engine') => {
    setManualInputs(prev => {
      const newState = { ...prev, [field]: !prev[field] };
      // Also reset dependent fields if switching to manual or resetting
      if (field === 'make') {
        setVehicle(v => ({ ...v, make: '', model: '', engineType: '' }));
      } else if (field === 'model') {
        setVehicle(v => ({ ...v, model: '', engineType: '' }));
      } else if (field === 'engine') {
        setVehicle(v => ({ ...v, engineType: '' }));
      }
      return newState;
    });
  };

  const handleComplaintChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as any;
    setComplaint(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];
          const text = await transcribeAudio(base64);
          setComplaint(prev => ({ ...prev, description: prev.description + ' ' + text }));
        };
        reader.readAsDataURL(audioBlob);
      };
      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error starting recording:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAttachedPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const photoBase64 = attachedPhoto?.split(',')[1];
      const result = await generateDiagnosis(vehicle, complaint, photoBase64);
      setDiagnosis(result);
      setIsSaved(false);
      setStep(3);
    } catch (err) {
      alert("Analisa gagal. Periksa koneksi atau parameter input Anda.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleViewServiceManual = () => {
    if (!vehicle.make || !vehicle.model) {
      alert("Tolong masukkan Merek dan Model terlebih dahulu.");
      return;
    }

    let url = diagnosis?.technicalLinks?.serviceManual;

    if (!url) {
      const searchQuery = `${vehicle.make} ${vehicle.model} ${vehicle.engineType || ''} factory service manual workshop repair manual PDF filetype:pdf`.trim();
      url = `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`;
    }

    window.open(url, '_blank');
  };

  const exportToPDF = () => {
    if (!diagnosis) return;
    const doc = new jsPDF();
    const primaryColor: [number, number, number] = [0, 113, 188];
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text("MOBENG AI DIAGNOSIS REPORT", 14, 20);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text("Master Technician AI System by Mobeng", 14, 28);
    doc.text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, 170, 20);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text("Informasi Kendaraan", 14, 50);
    autoTable(doc, {
      startY: 55,
      head: [['Merek', 'Model', 'Mesin', 'Kilometer']],
      body: [[vehicle.make, vehicle.model, vehicle.engineType, `${vehicle.mileage} KM`]],
      theme: 'grid',
      headStyles: { fillColor: [241, 245, 249], textColor: [71, 85, 105], fontStyle: 'bold' },
    });
    let finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text("Hasil Analisa Master Technician", 14, finalY);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const splitText = doc.splitTextToSize(diagnosis.mainAnalysis, 180);
    doc.text(splitText, 14, finalY + 7);
    finalY += 12 + (splitText.length * 5);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text("Probabilitas Penyebab", 14, finalY);
    autoTable(doc, {
      startY: finalY + 5,
      head: [['Penyebab', 'Probabilitas', 'Deskripsi']],
      body: diagnosis.potentialCauses.map(c => [c.cause, `${c.probability}%`, c.description]),
      headStyles: { fillColor: primaryColor },
      columnStyles: { 0: { fontStyle: 'bold' }, 1: { halign: 'center' } }
    });
    finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text("Guided Inspection (SOP)", 14, finalY);
    autoTable(doc, {
      startY: finalY + 5,
      head: [['Langkah', 'Action']],
      body: diagnosis.troubleshootingSteps.map((s, i) => [`${i + 1}. ${s.step}`, s.action]),
      headStyles: { fillColor: [100, 116, 139] },
      columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold' } }
    });
    doc.save(`Mobeng_Diagnosis_${vehicle.make}_${vehicle.model}_${new Date().getTime()}.pdf`);
  };

  const resetForm = () => {
    setStep(1);
    setView('main');
    setDiagnosis(null);
    setAttachedPhoto(null);
    setIsSaved(false);
    setManualInputs({ make: false, model: false, engine: false });
    setVehicle({
      make: '', model: '', variant: '', engineType: '', transmission: 'Automatic', mileage: '', fuelType: 'Bensin'
    });
    setComplaint({
      description: '', whenOccurs: '', engineTemp: 'Normal', drivingCondition: 'Idle', environmentLoad: 'Normal', frequency: 'Terus-menerus', isReproducible: true, hasCheckEngine: false, dtcCode: '', location: '', lastServiceItem: ''
    });
  };

  return (
    <div className="min-h-screen pb-12">
      <header className="bg-white border-b sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={resetForm}>
            <MobengLogo />
            <div>
              <h1 className="font-bold text-slate-800 leading-none">
                Mobeng <span className="text-[#0071BC]">AI</span>
              </h1>
              <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-widest">Master Diagnosis</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setView(view === 'history' ? 'main' : 'history')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all ${view === 'history'
                ? 'bg-[#0071BC]/10 text-[#0071BC]'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
            >
              {view === 'history' ? <ArrowLeft size={16} /> : <Database size={16} />}
              {view === 'history' ? 'Kembali' : 'Database Riwayat'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-8">
        {view === 'history' ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <h2 className="text-2xl font-bold text-slate-800">Riwayat Diagnosa</h2>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Tanggal</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Kendaraan</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Confidence</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {history.length === 0 ? (
                    <tr><td colSpan={4} className="px-6 py-20 text-center text-slate-400">Kosong</td></tr>
                  ) : (
                    history.map(item => (
                      <tr key={item.id} onClick={() => loadFromHistory(item)} className="hover:bg-blue-50 cursor-pointer transition-colors">
                        <td className="px-6 py-4 text-sm">{new Date(item.timestamp).toLocaleDateString()}</td>
                        <td className="px-6 py-4">
                          <div className="font-bold">{item.vehicle.make} {item.vehicle.model}</div>
                          <div className="text-xs text-slate-500">{item.vehicle.engineType}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">{item.confidence}%</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={(e) => deleteHistoryItem(item.id, e)} className="p-2 text-slate-300 hover:text-rose-500"><Trash2 size={16} /></button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            <div className="flex items-center justify-center mb-8">
              <div className="flex items-center w-full max-w-2xl">
                {[1, 2, 3].map((s) => (
                  <React.Fragment key={s}>
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${step >= s ? 'bg-[#0071BC] border-[#0071BC] text-white' : 'bg-white border-slate-200 text-slate-400'}`}>
                      {step > s ? <CheckCircle2 size={20} /> : s}
                    </div>
                    {s < 3 && <div className={`flex-1 h-1 mx-4 rounded ${step > s ? 'bg-[#0071BC]' : 'bg-slate-200'}`} />}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8">
                {step === 1 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-blue-50 text-[#0071BC] rounded-lg"><Car size={24} /></div>
                      <h2 className="text-xl font-bold text-slate-800">Identifikasi Kendaraan</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Merek Dropdown */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-sm font-medium text-slate-700">Merek</label>
                          <button
                            onClick={() => toggleManual('make')}
                            className="text-[10px] flex items-center gap-1 font-bold text-[#0071BC] hover:underline uppercase"
                          >
                            {manualInputs.make ? <><RotateCcw size={10} /> List Merek</> : <><Edit2 size={10} /> Input Manual</>}
                          </button>
                        </div>
                        {manualInputs.make ? (
                          <input
                            name="make" value={vehicle.make} onChange={handleVehicleChange}
                            placeholder="Ketik Merek (e.g. BMW)"
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#0071BC] outline-none"
                          />
                        ) : (
                          <select
                            name="make" value={vehicle.make} onChange={handleVehicleChange}
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-white outline-none"
                          >
                            <option value="">Pilih Merek</option>
                            {Object.keys(CAR_DATABASE).sort().map(brand => <option key={brand} value={brand}>{brand}</option>)}
                          </select>
                        )}
                      </div>

                      {/* Model Dropdown */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-slate-700">Model</label>
                            <button
                              onClick={handleViewServiceManual}
                              title="Lihat Service Manual PDF"
                              className={`p-1 rounded-full transition-all ${vehicle.model ? 'text-[#0071BC] hover:bg-blue-50' : 'text-slate-300'}`}
                              disabled={!vehicle.model}
                            >
                              <BookOpen size={16} />
                            </button>
                          </div>
                          <button
                            onClick={() => toggleManual('model')}
                            className="text-[10px] flex items-center gap-1 font-bold text-[#0071BC] hover:underline uppercase"
                            disabled={!vehicle.make && !manualInputs.make}
                          >
                            {manualInputs.model ? <><RotateCcw size={10} /> List Model</> : <><Edit2 size={10} /> Input Manual</>}
                          </button>
                        </div>
                        {manualInputs.model ? (
                          <input
                            name="model" value={vehicle.model} onChange={handleVehicleChange}
                            placeholder="Ketik Model (e.g. X5)"
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#0071BC] outline-none"
                          />
                        ) : (
                          <select
                            name="model" value={vehicle.model} onChange={handleVehicleChange}
                            disabled={!vehicle.make}
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-white disabled:bg-slate-50 outline-none"
                          >
                            <option value="">Pilih Model</option>
                            {modelOptions.sort().map(m => <option key={m} value={m}>{m}</option>)}
                          </select>
                        )}
                      </div>

                      {/* Tipe Mesin Dropdown */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-sm font-medium text-slate-700">Tipe Mesin</label>
                          <button
                            onClick={() => toggleManual('engine')}
                            className="text-[10px] flex items-center gap-1 font-bold text-[#0071BC] hover:underline uppercase"
                            disabled={(!vehicle.model && !manualInputs.model) || (!vehicle.make && !manualInputs.make)}
                          >
                            {manualInputs.engine ? <><RotateCcw size={10} /> List Mesin</> : <><Edit2 size={10} /> Input Manual</>}
                          </button>
                        </div>
                        {manualInputs.engine ? (
                          <input
                            name="engineType" value={vehicle.engineType} onChange={handleVehicleChange}
                            placeholder="Ketik Tipe Mesin (e.g. B57 Diesel)"
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#0071BC] outline-none"
                          />
                        ) : (
                          <select
                            name="engineType" value={vehicle.engineType} onChange={handleVehicleChange}
                            disabled={!vehicle.model}
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-white disabled:bg-slate-50 outline-none"
                          >
                            <option value="">Pilih Tipe Mesin</option>
                            {engineOptions.map(e => <option key={e} value={e}>{e}</option>)}
                          </select>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Transmisi</label>
                        <select
                          name="transmission" value={vehicle.transmission} onChange={handleVehicleChange}
                          className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-white outline-none"
                        >
                          <option>Automatic (AT/CVT)</option>
                          <option>Manual</option>
                          <option>AMT / i-AMT</option>
                          <option>Dual Clutch (DCT)</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Kilometer (KM)</label>
                        <input
                          name="mileage" value={vehicle.mileage} onChange={handleVehicleChange}
                          className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-[#0071BC] outline-none"
                          placeholder="e.g. 120.000"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Bahan Bakar</label>
                        <select
                          name="fuelType" value={vehicle.fuelType} onChange={handleVehicleChange}
                          className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-white outline-none"
                        >
                          <option>Bensin</option>
                          <option>Diesel</option>
                          <option>Hybrid</option>
                          <option>Electric (EV)</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                      <button
                        onClick={() => setStep(2)}
                        className="flex items-center gap-2 bg-[#0071BC] text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50 transition-opacity"
                        disabled={!vehicle.make || !vehicle.model}
                      >
                        Lanjutkan <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><AlertTriangle size={24} /></div>
                      <h2 className="text-xl font-bold text-slate-800">Detail Diagnosa Tajam</h2>
                    </div>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-slate-700">Apa yang dikeluhkan?</label>
                          <button
                            onClick={isRecording ? stopRecording : startRecording}
                            className={`flex items-center gap-1 text-xs px-3 py-1 rounded-full ${isRecording ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-slate-100 text-slate-600'}`}
                          >
                            <Mic size={14} /> {isRecording ? 'Merekam...' : 'Gunakan Audio'}
                          </button>
                        </div>
                        <textarea
                          name="description" value={complaint.description} onChange={handleComplaintChange}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#0071BC] min-h-[100px] outline-none transition-all"
                          placeholder="Contoh: Mesin brebet dan hilang tenaga saat injak gas dalam-dalam..."
                        />
                      </div>

                      {/* Diagnostic Grid for Sharp Parameters */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-1">
                            <Thermometer size={16} className="text-orange-500" />
                            <label className="text-xs font-bold text-slate-500 uppercase">Suhu Mesin</label>
                          </div>
                          <select
                            name="engineTemp" value={complaint.engineTemp} onChange={handleComplaintChange}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm outline-none"
                          >
                            <option>Cold Start (Pagi hari)</option>
                            <option>Normal (Suhu Operasional)</option>
                            <option>Overheat / Sangat Panas</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-1">
                            <Activity size={16} className="text-blue-500" />
                            <label className="text-xs font-bold text-slate-500 uppercase">Saat Kondisi Apa?</label>
                          </div>
                          <select
                            name="drivingCondition" value={complaint.drivingCondition} onChange={handleComplaintChange}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm outline-none"
                          >
                            <option>Idle (Langsam)</option>
                            <option>Akselerasi (Injak Gas)</option>
                            <option>Cruising (Kecepatan Stabil)</option>
                            <option>Deselerasi (Lepas Gas)</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-1">
                            <Wind size={16} className="text-emerald-500" />
                            <label className="text-xs font-bold text-slate-500 uppercase">Lingkungan / Beban</label>
                          </div>
                          <select
                            name="environmentLoad" value={complaint.environmentLoad} onChange={handleComplaintChange}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm outline-none"
                          >
                            <option>Normal (Jalan Datar)</option>
                            <option>Macet (Stop & Go)</option>
                            <option>Tanjakan / Beban Berat</option>
                            <option>Kondisi Hujan / Banjir</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-1">
                            <Repeat size={16} className="text-purple-500" />
                            <label className="text-xs font-bold text-slate-500 uppercase">Kapan / Seberapa Sering?</label>
                          </div>
                          <select
                            name="frequency" value={complaint.frequency} onChange={handleComplaintChange}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm outline-none"
                          >
                            <option>Terus-menerus (Konstan)</option>
                            <option>Kadang-kadang (Intermittent)</option>
                            <option>Hanya Sekali (Satu Kejadian)</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 mb-1">
                          <ClipboardList size={16} className="text-[#0071BC]" />
                          <label className="text-sm font-medium text-slate-700">Item Service Terakhir (Penting)</label>
                        </div>
                        <input
                          name="lastServiceItem" value={complaint.lastServiceItem} onChange={handleComplaintChange}
                          className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-[#0071BC]"
                          placeholder="e.g. Ganti Busi, Filter Bensin, atau Tune-up"
                        />
                      </div>

                      <div className="p-4 bg-amber-50 rounded-xl space-y-4 border border-amber-100">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" name="hasCheckEngine" checked={complaint.hasCheckEngine} onChange={handleComplaintChange} className="w-4 h-4 text-[#0071BC]" />
                            <span className="text-sm font-bold text-amber-800">Lampu Check Engine Menyala?</span>
                          </label>
                          {complaint.hasCheckEngine && (
                            <input
                              name="dtcCode" value={complaint.dtcCode} onChange={handleComplaintChange}
                              className="px-3 py-1 rounded border border-amber-200 text-sm font-mono uppercase bg-white focus:ring-2 focus:ring-amber-500 outline-none"
                              placeholder="DTC (e.g. P0301)"
                            />
                          )}
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" name="isReproducible" checked={complaint.isReproducible} onChange={handleComplaintChange} className="w-4 h-4 text-[#0071BC]" />
                          <span className="text-sm font-medium text-slate-700">Masalah dapat diduplikasi mekanik?</span>
                        </label>
                      </div>

                      <div className="space-y-3">
                        <label className="text-sm font-medium text-slate-700">Visual Evidence (Foto Busi/Oli/Sensor)</label>
                        <div className="flex flex-wrap gap-4">
                          <button onClick={() => fileInputRef.current?.click()} className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 hover:border-[#0071BC] hover:bg-blue-50 transition-all">
                            <Camera size={20} />
                            <span className="text-[8px] mt-2 font-bold uppercase">UPLOAD</span>
                            <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
                          </button>
                          {attachedPhoto && (
                            <div className="relative w-24 h-24 group">
                              <img src={attachedPhoto} alt="Preview" className="w-full h-full object-cover rounded-xl border" />
                              <button onClick={() => setAttachedPhoto(null)} className="absolute -top-2 -right-2 p-1 bg-rose-500 text-white rounded-full"><Trash2 size={12} /></button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="mt-8 flex justify-between">
                      <button onClick={() => setStep(1)} className="text-slate-500 font-medium hover:text-slate-800">Kembali</button>
                      <button
                        onClick={runAnalysis}
                        disabled={isAnalyzing || !complaint.description}
                        className="flex items-center gap-2 bg-[#0071BC] text-white px-8 py-3 rounded-xl font-bold shadow-xl shadow-blue-200 transition-all hover:bg-[#005a96] disabled:opacity-50"
                      >
                        {isAnalyzing ? <><Loader2 className="animate-spin" size={18} /> Menganalisa...</> : 'Mulai Diagnosa Master'}
                      </button>
                    </div>
                  </div>
                )}

                {step === 3 && diagnosis && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-[#0071BC] rounded-2xl p-8 text-white shadow-xl shadow-blue-200 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-5"><Car size={200} /></div>
                      <div className="flex justify-between items-start mb-6 relative z-10">
                        <div>
                          <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-widest">DIAGNOSA MASTER TECHNICIAN</span>
                          <h2 className="text-2xl font-bold mt-2">{vehicle.make} {vehicle.model}</h2>
                          <p className="text-blue-200 text-xs mt-1">{vehicle.engineType} • {vehicle.mileage} KM</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={saveToDatabase} disabled={isSaved} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${isSaved ? 'bg-emerald-500 text-white' : 'bg-white text-[#0071BC] hover:bg-blue-50'}`}>
                            {isSaved ? <CheckCircle2 size={16} /> : <Save size={16} />}
                            {isSaved ? 'Tersimpan' : 'Simpan Database'}
                          </button>
                          <button onClick={exportToPDF} className="bg-white text-[#0071BC] px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-50">
                            <Download size={16} /> PDF Report
                          </button>
                        </div>
                      </div>
                      <p className="text-blue-50 leading-relaxed bg-black/10 p-5 rounded-xl border border-white/10 relative z-10">{diagnosis.mainAnalysis}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2"><Target size={18} className="text-[#0071BC]" /> Probabilitas Penyebab</h3>
                        <div className="h-[300px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={diagnosis.potentialCauses} layout="vertical" margin={{ left: 20, right: 20, top: 10, bottom: 10 }}>
                              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                              <XAxis type="number" hide />
                              <YAxis
                                dataKey="cause"
                                type="category"
                                width={180}
                                tick={{ fontSize: 11, fill: '#64748b' }}
                                tickLine={false}
                              />
                              <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                              <Bar dataKey="probability" radius={[0, 4, 4, 0]}>
                                {diagnosis.potentialCauses.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={index === 0 ? '#0071BC' : '#94a3b8'} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Wrench size={18} className="text-slate-400" /> Tools & Estimasi</h3>
                        <div className="flex flex-wrap gap-2 mb-auto">
                          {diagnosis.requiredTools.map((tool, idx) => (
                            <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium border border-slate-200">{tool}</span>
                          ))}
                        </div>
                        <div className="mt-6 p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                          <div className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">ESTIMASI WAKTU PENGERJAAN (FRT)</div>
                          <div className="text-xl font-black text-emerald-700">{diagnosis.estimatedLaborTime}</div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                      <div className="px-8 py-6 border-b bg-slate-50"><h3 className="font-bold text-slate-800 text-lg">Guided Inspection (SOP)</h3></div>
                      <div className="divide-y">
                        {diagnosis.troubleshootingSteps.map((step, idx) => (
                          <div key={idx} className="p-6 flex gap-4 hover:bg-slate-50 transition-colors">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-sm shadow-inner">{idx + 1}</div>
                            <div>
                              <div className="font-bold text-slate-800">{step.step}</div>
                              <p className="text-sm text-slate-600 mt-1">{step.action}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                      <div className="px-8 py-6 border-b flex items-center justify-between bg-slate-50">
                        <h3 className="font-bold text-slate-800 text-lg">Parts Compatibility (Katalog Suku Cadang)</h3>
                      </div>
                      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {diagnosis.estimatedParts.map((part, idx) => (
                          <div key={idx} className="p-4 border rounded-xl flex items-center justify-between hover:border-blue-300 transition-colors bg-white">
                            <div>
                              <div className="text-sm font-bold text-slate-800">{part.name}</div>
                              <div className="text-xs font-mono text-slate-400 mt-1">{part.partNumber}</div>
                            </div>
                            <div className="text-sm font-bold text-blue-600">{part.estimatedPrice || 'N/A'}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-center pt-6">
                      <button onClick={resetForm} className="text-slate-400 hover:text-[#0071BC] font-bold text-sm transition-colors flex items-center gap-2">
                        <RotateCcw size={14} /> Mulai Diagnosa Baru
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><HistoryIcon size={18} className="text-[#0071BC]" /> Info Database</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500">History Tersimpan</span>
                      <span className="font-bold text-slate-800">{history.length} Unit</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500">Cakupan Data</span>
                      <span className="font-bold text-slate-800 text-[10px] uppercase tracking-tighter bg-blue-50 text-blue-700 px-2 py-0.5 rounded">PASAR INDONESIA 2010-2025</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#0071BC] rounded-2xl p-6 text-white relative overflow-hidden shadow-lg shadow-blue-200">
                  <div className="absolute top-0 right-0 p-4 opacity-10"><Car size={100} /></div>
                  <h3 className="font-bold mb-2 flex items-center gap-2 relative z-10"><CheckCircle2 size={18} /> Master Diagnostic Mode</h3>
                  <p className="text-blue-100 text-xs leading-relaxed relative z-10">Mekanik Mobeng dapat memasukkan data secara manual jika unit kendaraan (seperti unit CBU atau model terbaru) tidak terdaftar pada menu drop-down.</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">Panduan Penggunaan</h3>
                  <ul className="text-xs text-slate-600 space-y-3">
                    <li className="flex gap-2"><span className="text-[#0071BC] font-bold">1.</span> Pilih data kendaraan se-spesifik mungkin agar AI dapat mengakses basis data komponen yang tepat.</li>
                    <li className="flex gap-2"><span className="text-[#0071BC] font-bold">2.</span> Masukkan kode DTC jika lampu MIL menyala untuk akurasi diagnosa sensorik hingga 95%.</li>
                    <li className="flex gap-2"><span className="text-[#0071BC] font-bold">3.</span> Isi Parameter Tajam (Suhu, Kondisi) untuk membantu AI melakukan eliminasi penyebab.</li>
                    <li className="flex gap-2"><span className="text-[#0071BC] font-bold">4.</span> Klik ikon <BookOpen size={12} /> di samping model untuk akses cepat dokumen teknis.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
