'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  RefreshCcw,
  Scan,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Ticket,
  XCircle,
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';

// ============================================================================
// MOCK DATA
// ============================================================================

const MOCK_LOGS = Array.from({ length: 25 }).map((_, i) => ({
  id: `log_${i}`,
  token_id: 10000 + i,
  status: Math.random() > 0.1 ? 'ADMITTED' : 'REJECTED',
  reason: Math.random() > 0.1 ? null : 'Already Used',
  buyer_address: `0x${Math.floor(Math.random() * 16777215)
    .toString(16)
    .substring(0, 4)}...${Math.floor(Math.random() * 16777215)
    .toString(16)
    .substring(0, 4)}`,
  owner_name:
    i % 3 === 0 ? 'John Doe' : i % 2 === 0 ? 'Jane Smith' : 'Mike Ross',
  scanned_at: new Date(Date.now() - 1000 * 60 * i * 5),
  scanned_by: i % 5 === 0 ? 'Gate_Security_01' : 'Staff_Sarah',
  ticket_tier: i % 4 === 0 ? 'VIP Package' : 'General Admission',
  seat: i % 4 === 0 ? `Sec A, Row ${i}, Seat 12` : 'General Standing',
}));

export default function VenueEventHistoryPage() {
  const params = useParams();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredLogs = MOCK_LOGS.filter(log => {
    const matchesSearch =
      log.owner_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.token_id.toString().includes(searchQuery);
    const matchesStatus = statusFilter === 'ALL' || log.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <main className="min-h-screen bg-[#F0F2F5] font-sans text-slate-900 flex flex-col">
      {/* HEADER HERO - Extended Height for Overlap */}
      <div className="bg-slate-900 relative pb-24 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#3D37F1] opacity-20 blur-[120px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#F5167E] opacity-10 blur-[100px] rounded-full -translate-x-1/3 translate-y-1/3 pointer-events-none" />

        <div className="container mx-auto px-6 pt-10 relative z-10">
          <div className="flex items-center gap-2 mb-8 text-slate-400">
            <Button
              variant="ghost"
              className="h-8 px-2 text-slate-400 hover:text-white hover:bg-white/10"
              onClick={() => router.back()}
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
            </Button>
            <span className="text-slate-600">|</span>
            <span className="text-xs font-bold uppercase tracking-widest text-[#3D37F1]">
              Audit Logs
            </span>
          </div>

          <div className="flex flex-col lg:flex-row justify-between items-end gap-6 mb-6">
            <div>
              <h1 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">
                Entrance
                <br />
                History
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-400">
                <div className="flex items-center gap-2 text-slate-300">
                  <Calendar className="w-4 h-4 text-[#F5167E]" />
                  <span>Taylor Swift: The Eras Tour</span>
                </div>
                <div className="w-1 h-1 bg-slate-700 rounded-full" />
                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>12,450 Admitted</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="h-11 bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white font-bold backdrop-blur-md"
              >
                <RefreshCcw className="w-4 h-4 mr-2" /> Refresh
              </Button>
              <Button className="h-11 bg-white text-slate-900 hover:bg-slate-100 font-bold shadow-lg shadow-white/10">
                <Download className="w-4 h-4 mr-2" /> Export CSV
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT WITH FLOATING SEARCH BAR */}
      <div className="container mx-auto px-6 -mt-16 relative z-20 flex-1 pb-16">
        {/* FLOATING SEARCH BAR */}
        <div className="bg-white rounded-3xl p-3 shadow-2xl shadow-slate-900/10 mb-8 border border-white/50 backdrop-blur-xl flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:flex-1">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-[#3D37F1]">
              <Search className="w-5 h-5" />
            </div>
            <Input
              placeholder="Search attendee by name, wallet, or token ID..."
              className="pl-16 h-14 bg-transparent border-0 text-lg font-medium placeholder:text-gray-400 focus-visible:ring-0"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="h-8 w-[1px] bg-gray-200 hidden md:block" />

          <div className="flex gap-3 w-full md:w-auto px-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px] h-11 border-gray-200 bg-gray-50/50 rounded-xl font-bold text-slate-700 hover:bg-white hover:border-[#3D37F1] transition-all">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="ADMITTED">Admitted Only</SelectItem>
                <SelectItem value="REJECTED">Rejected Only</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              className="h-11 w-11 border-gray-200 text-gray-500 rounded-xl hover:bg-white hover:text-slate-900 hover:border-gray-300"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* TABLE CONTAINER */}
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-slate-200/40 overflow-hidden min-h-[500px]">
          <Table>
            <TableHeader className="bg-slate-50/50 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-100">
              <TableRow className="border-gray-100 hover:bg-transparent">
                <TableHead className="font-extrabold text-slate-400 text-xs uppercase tracking-widest pl-8 w-[140px] py-6">
                  Time
                </TableHead>
                <TableHead className="font-extrabold text-slate-400 text-xs uppercase tracking-widest py-6">
                  Attendee
                </TableHead>
                <TableHead className="font-extrabold text-slate-400 text-xs uppercase tracking-widest py-6">
                  Ticket Access
                </TableHead>
                <TableHead className="font-extrabold text-slate-400 text-xs uppercase tracking-widest w-[160px] py-6">
                  Result
                </TableHead>
                <TableHead className="font-extrabold text-slate-400 text-xs uppercase tracking-widest text-right pr-8 w-[200px] py-6">
                  Verified By
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map(log => (
                <TableRow
                  key={log.id}
                  className="border-gray-50 hover:bg-blue-50/30 transition-all group cursor-default"
                >
                  {/* TIME */}
                  <TableCell className="pl-8 font-medium text-gray-500 py-5 align-middle">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 text-base group-hover:text-[#3D37F1] transition-colors">
                        {format(log.scanned_at, 'HH:mm')}
                      </span>
                      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">
                        {format(log.scanned_at, 'MMM d')}
                      </span>
                    </div>
                  </TableCell>

                  {/* ATTENDEE */}
                  <TableCell className="py-5 align-middle">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#3D37F1]/5 to-[#F5167E]/5 group-hover:from-[#3D37F1]/10 group-hover:to-[#F5167E]/10 flex items-center justify-center text-[#3D37F1] shrink-0 font-black text-lg transition-colors border border-transparent group-hover:border-[#3D37F1]/20">
                        {log.owner_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-base">
                          {log.owner_name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            variant="secondary"
                            className="bg-gray-100 text-gray-500 h-5 px-1.5 text-[10px] tracking-tighter"
                          >
                            {log.buyer_address}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  {/* TICKET DETAILS */}
                  <TableCell className="py-5 align-middle">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="bg-blue-50 text-blue-700 font-bold text-xs px-2 py-1 rounded-md border border-blue-100">
                          #{log.token_id}
                        </span>
                        <span className="text-sm font-bold text-slate-700">
                          {log.ticket_tier}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                        <Ticket className="w-3.5 h-3.5" />
                        {log.seat}
                      </div>
                    </div>
                  </TableCell>

                  {/* STATUS */}
                  <TableCell className="py-5 align-middle">
                    {log.status === 'ADMITTED' ? (
                      <div className="bg-green-50 text-green-700 border border-green-100 px-3 py-1.5 rounded-xl inline-flex items-center gap-2">
                        <div className="bg-green-500 p-1 rounded-full text-white">
                          <CheckCircle2 className="w-3 h-3" />
                        </div>
                        <span className="font-bold text-sm">Admitted</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-start gap-1">
                        <div className="bg-red-50 text-red-700 border border-red-100 px-3 py-1.5 rounded-xl inline-flex items-center gap-2">
                          <div className="bg-red-500 p-1 rounded-full text-white">
                            <XCircle className="w-3 h-3" />
                          </div>
                          <span className="font-bold text-sm">Rejected</span>
                        </div>
                        <span className="text-[10px] text-red-500 font-bold pl-2">
                          {log.reason}
                        </span>
                      </div>
                    )}
                  </TableCell>

                  {/* STAFF SCANNED BY */}
                  <TableCell className="text-right pr-8 py-5 align-middle">
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-2 text-slate-700 font-bold text-sm bg-gray-50 px-3 py-1.5 rounded-lg">
                        <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>{log.scanned_by}</span>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredLogs.length === 0 && (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center text-gray-400">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <Scan className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-lg font-bold text-slate-700 mb-1">
                No logs found
              </p>
              <p className="text-sm">
                Try adjusting your filters or search query.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
