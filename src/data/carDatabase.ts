// Komprehensif Database Kendaraan Indonesia (15 Tahun Terakhir)
export const CAR_DATABASE: Record<string, Record<string, string[]>> = {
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
