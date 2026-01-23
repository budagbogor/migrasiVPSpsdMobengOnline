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
            <div ref={ref} className="hidden print:block font-sans text-sm text-black bg-white p-8">
                {/* Header */}
                <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-4">
                    <div>
                        <h1 className="text-xl font-bold uppercase">Form Penyelesaian Keluhan</h1>
                        <h2 className="text-lg font-bold uppercase">Pelanggan Mobeng</h2>
                    </div>
                    <div className="text-right">
                        <div className="flex items-center gap-2 mb-2 justify-end">
                            <span className="font-bold">STATUS KASUS:</span>
                            <div className="border border-black px-4 py-1 font-bold">
                                {ticket.status === 'closed' || ticket.status === 'repair_completed' ? 'SELESAI' : 'PENDING'}
                            </div>
                        </div>
                        {/* Logo Placeholder - Text for now as we don't have the asset URL handy, or use a placeholder */}
                        <div className="text-2xl font-black text-orange-600 italic tracking-tighter">
                            mobeng
                        </div>
                        <div className="text-xs font-bold text-gray-600">Ganti Oli & Servis Mobil</div>
                    </div>
                </div>

                {/* Data Grid */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                    {/* Left Column: Customer Data */}
                    <div className="border border-black p-4 space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Nama Pelanggan</div>
                            <div className="col-span-2">: {ticket.customer_name}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">No. HP</div>
                            <div className="col-span-2">: {ticket.customer_phone}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Merk & Jenis Kendaraan</div>
                            <div className="col-span-2">: {ticket.vehicle_brand} {ticket.vehicle_model}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">No. Polisi</div>
                            <div className="col-span-2">: {ticket.vehicle_plate_number}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Alamat</div>
                            <div className="col-span-2 h-16 align-top overflow-hidden">
                                : {ticket.customer_address || "-"}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Store Data */}
                    <div className="border border-black p-4 space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Toko</div>
                            <div className="col-span-2">: {ticket.branch}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Nama Leader</div>
                            <div className="col-span-2">: -</div> {/* Data not explicitly available, leave blank or dash */}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Tanggal Keluhan</div>
                            <div className="col-span-2">: {formatDate(ticket.created_at)}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Tanggal Transaksi</div>
                            <div className="col-span-2">: {formatDate(ticket.last_service_date)}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Nomor Invoice</div>
                            <div className="col-span-2">: -</div> {/* Data not explicitly available */}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Media Keluhan</div>
                            <div className="col-span-2">: Langsung / Aplikasi</div>
                        </div>
                    </div>
                </div>

                {/* Complaint Details */}
                <div className="border border-black mb-4">
                    <div className="border-b border-black p-2 font-bold bg-gray-100">
                        HAL YANG DIKELUHKAN OLEH PELANGGAN
                    </div>
                    <div className="p-4 min-h-[100px] whitespace-pre-wrap">
                        {ticket.description}
                    </div>
                    <div className="border-t border-black p-2 flex justify-between items-center">
                        <div>
                            <span className="font-bold">Kategori Keluhan:</span> {ticket.category}
                        </div>
                        <div className="w-48 text-center">
                            <div className="h-16"></div>
                            <div className="border-t border-black pt-1 font-bold">Ttd Pelanggan</div>
                        </div>
                    </div>
                </div>

                {/* Analysis */}
                <div className="border border-black mb-4">
                    <div className="border-b border-black p-2 font-bold bg-gray-100">
                        ANALISA MASALAH
                    </div>
                    <div className="p-4 min-h-[100px] whitespace-pre-wrap">
                        {technicalReport?.damage_analysis || "-"}
                    </div>
                </div>

                {/* Resolution */}
                <div className="border border-black mb-4">
                    <div className="border-b border-black p-2 font-bold bg-gray-100">
                        PENYELESAIAN
                    </div>
                    <div className="p-4 min-h-[100px] whitespace-pre-wrap">
                        {technicalReport?.repair_method || "-"}
                        {technicalReport?.problem_parts && (
                            <div className="mt-2">
                                <strong>Part Bermasalah:</strong> {technicalReport.problem_parts}
                            </div>
                        )}
                        {technicalReport?.conclusion && (
                            <div className="mt-2">
                                <strong>Kesimpulan:</strong> {technicalReport.conclusion}
                            </div>
                        )}
                    </div>

                    <div className="border-t border-black p-4 grid grid-cols-2 gap-4">
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Tanggal Penyelesaian</div>
                            <div className="col-span-2">: {formatDate(ticket.updated_at)}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Lokasi Penyelesaian</div>
                            <div className="col-span-2">: {ticket.branch}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">PIC Penyelesaian</div>
                            <div className="col-span-2">: {technicalReport?.pic_name || "-"}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Jabatan</div>
                            <div className="col-span-2">: Teknisi</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="font-semibold">Biaya Penyelesaian</div>
                            <div className="col-span-2">: {formatCurrency(technicalReport?.estimated_cost)} (Estimasi)</div>
                        </div>
                    </div>
                </div>

                {/* Proof of Completion */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="border border-black">
                        <div className="border-b border-black p-2 font-bold bg-gray-100 text-center">
                            BUKTI PENYELESAIAN
                        </div>
                        <div className="p-4 min-h-[150px] flex items-center justify-center">
                            {/* Placeholder or actual image if available in technical report/ticket attachments */}
                            <p className="text-gray-400 italic text-center text-xs">
                                (Tempelkan Foto / Email / SMS / Invoice Pelanggan disini)
                            </p>
                        </div>
                    </div>
                    <div className="border border-black p-4 flex flex-col justify-end">
                        <div className="grid grid-cols-2 gap-8 text-center">
                            <div>
                                <div className="h-20 mb-2"></div>
                                <div className="border-t border-black pt-1 font-bold">TTD PIC Penyelesaian</div>
                            </div>
                            <div>
                                <div className="h-20 mb-2"></div>
                                <div className="border-t border-black pt-1 font-bold">TTD Atasan PIC Penyelesaian</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
);

FPKPrint.displayName = "FPKPrint";
