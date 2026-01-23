import { forwardRef } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface FPKPrintProps {
    ticket: any;
    technicalReport: any;
    history?: any[];
}

export const FPKPrint = forwardRef<HTMLDivElement, FPKPrintProps>(
    ({ ticket, technicalReport, history }, ref) => {
        // Helper to format currency
        const formatCurrency = (value: number | null) => {
            if (value === null || value === undefined) return "-";
            return new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
            }).format(value);
        };

        // Helper to format date
        const formatDate = (dateString: string | null) => {
            if (!dateString) return "-";
            return format(new Date(dateString), "dd MMMM yyyy", { locale: id });
        };

        return (
            <div ref={ref} className="hidden print:block font-sans text-xs text-black bg-white p-6 max-w-[210mm] mx-auto h-[297mm] overflow-hidden leading-tight">
                {/* Header */}
                <div className="flex justify-between items-start border-b-2 border-black pb-2 mb-2">
                    <div className="pt-2">
                        <h1 className="text-lg font-bold uppercase tracking-wider">Form Penyelesaian Keluhan</h1>
                        <h2 className="text-base font-bold uppercase tracking-wider">Pelanggan Mobeng</h2>
                    </div>
                    <div className="flex flex-col items-end">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-[10px]">STATUS KASUS:</span>
                            <div className="border border-black px-3 py-0.5 font-bold text-sm">
                                {ticket.status === 'closed' || ticket.status === 'repair_completed' ? 'SELESAI' : 'PENDING'}
                            </div>
                        </div>
                        {/* Logo Image - Right under status */}
                        <div className="h-12 w-32 flex justify-end items-center mt-1">
                            <img
                                src="/mobeng-logo-blue.png"
                                alt="Mobeng Logo"
                                className="h-full w-auto object-contain"
                            />
                        </div>
                    </div>
                </div>

                {/* Data Grid */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                    {/* Left Column: Customer Data */}
                    <div className="border border-black p-2 space-y-1">
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Nama Pelanggan</div>
                            <div className="col-span-2">: {ticket.customer_name}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">No. HP</div>
                            <div className="col-span-2">: {ticket.customer_phone}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Merk & Jenis Kendaraan</div>
                            <div className="col-span-2">: {ticket.vehicle_brand} {ticket.vehicle_model}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">No. Polisi</div>
                            <div className="col-span-2">: {ticket.vehicle_plate_number}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Alamat</div>
                            <div className="col-span-2 h-10 overflow-hidden text-[10px] leading-tight">
                                : {ticket.customer_address || "-"}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Store Data */}
                    <div className="border border-black p-2 space-y-1">
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Toko</div>
                            <div className="col-span-2">: {ticket.branch}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Nama Leader</div>
                            <div className="col-span-2">: -</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Tanggal Keluhan</div>
                            <div className="col-span-2">: {formatDate(ticket.created_at)}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Tanggal Transaksi</div>
                            <div className="col-span-2">: {formatDate(ticket.last_service_date)}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Nomor Invoice</div>
                            <div className="col-span-2">: -</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Media Keluhan</div>
                            <div className="col-span-2">: Langsung / Aplikasi</div>
                        </div>
                    </div>
                </div>

                {/* Complaint Details */}
                <div className="border border-black mb-3">
                    <div className="border-b border-black px-2 py-1 font-bold bg-gray-100">
                        HAL YANG DIKELUHKAN OLEH PELANGGAN
                    </div>
                    <div className="p-2 min-h-[60px] whitespace-pre-wrap">
                        {ticket.description}
                    </div>
                    <div className="border-t border-black px-2 py-1 flex justify-between items-end">
                        <div>
                            <span className="font-bold">Kategori Keluhan:</span> {ticket.category}
                        </div>
                        <div className="w-32 text-center">
                            <div className="h-8"></div>
                            <div className="border-t border-black pt-0.5 font-bold text-[10px]">Ttd Pelanggan</div>
                        </div>
                    </div>
                </div>

                {/* Analysis */}
                <div className="border border-black mb-3">
                    <div className="border-b border-black px-2 py-1 font-bold bg-gray-100">
                        ANALISA MASALAH
                    </div>
                    <div className="p-2 min-h-[60px] whitespace-pre-wrap">
                        {technicalReport?.damage_analysis || "-"}
                    </div>
                </div>

                {/* Resolution */}
                <div className="border border-black mb-3">
                    <div className="border-b border-black px-2 py-1 font-bold bg-gray-100">
                        PENYELESAIAN
                    </div>
                    <div className="p-2 min-h-[80px] whitespace-pre-wrap">
                        {technicalReport?.repair_method || "-"}
                        {technicalReport?.problem_parts && (
                            <div className="mt-1">
                                <strong>Part Bermasalah:</strong> {technicalReport.problem_parts}
                            </div>
                        )}
                        {technicalReport?.conclusion && (
                            <div className="mt-1">
                                <strong>Kesimpulan:</strong> {technicalReport.conclusion}
                            </div>
                        )}
                    </div>

                    <div className="border-t border-black p-2 grid grid-cols-2 gap-3">
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Tanggal Penyelesaian</div>
                            <div className="col-span-2 text-[10px]">: {formatDate(ticket.updated_at)}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Lokasi Penyelesaian</div>
                            <div className="col-span-2">: {ticket.branch}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">PIC Penyelesaian</div>
                            <div className="col-span-2">: {technicalReport?.pic_name || "-"}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Jabatan</div>
                            <div className="col-span-2">: Teknisi</div>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                            <div className="font-semibold">Biaya Penyelesaian</div>
                            <div className="col-span-2">: {formatCurrency(technicalReport?.estimated_cost)}</div>
                        </div>
                    </div>
                </div>

                {/* Proof of Completion */}
                <div className="grid grid-cols-2 gap-3 h-[140px]">
                    <div className="border border-black flex flex-col">
                        <div className="border-b border-black px-2 py-1 font-bold bg-gray-100 text-center">
                            BUKTI PENYELESAIAN
                        </div>
                        <div className="flex-1 p-2 flex items-center justify-center">
                            {/* Placeholder or actual image if available in technical report/ticket attachments */}
                            <p className="text-gray-400 italic text-center text-[10px]">
                                (Tempelkan Foto / Email / SMS / Invoice Pelanggan disini)
                            </p>
                        </div>
                    </div>
                    <div className="border border-black p-2 flex flex-col justify-end">
                        <div className="grid grid-cols-2 gap-4 text-center">
                            <div className="flex flex-col justify-end h-full">
                                <div className="flex-1"></div>
                                <div className="border-t border-black pt-1 font-bold text-[10px]">TTD PIC Penyelesaian</div>
                            </div>
                            <div className="flex flex-col justify-end h-full">
                                <div className="flex-1"></div>
                                <div className="border-t border-black pt-1 font-bold text-[10px]">TTD Atasan PIC Penyelesaian</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
);

FPKPrint.displayName = "FPKPrint";
