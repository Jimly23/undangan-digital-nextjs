"use client";

import React, { useMemo } from 'react';
import { CheckCircle2, QrCode } from 'lucide-react';
import Template from '../sections-mahara/Template';
import { generateQrMatrix } from '@/lib/qrGenerator';

export interface GuestPass {
  nama_tamu: string;
  qr_token: string;
  is_checked_in: boolean;
  checked_in_at?: string | null;
}

interface QrPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  guestPass: GuestPass | null;
  warnaBg: string;
  warnaBorder: string;
}

export default function QrPassModal({
  isOpen,
  onClose,
  guestPass,
  warnaBg,
  warnaBorder,
}: QrPassModalProps) {
  const matrix = useMemo(() => {
    if (!guestPass?.qr_token) return null;
    try {
      return generateQrMatrix(guestPass.qr_token);
    } catch {
      return null;
    }
  }, [guestPass?.qr_token]);

  if (!isOpen || !guestPass || !matrix) return null;

  const quietZone = 4;
  const totalModules = matrix.length + quietZone * 2;

  const formattedCheckIn = guestPass.checked_in_at
    ? new Date(guestPass.checked_in_at).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <Template
      isOpen={isOpen}
      onClose={onClose}
      warnaBg={warnaBg}
      warnaBorder={warnaBorder}
      title="QR Check-in"
    >
      <div className="flex flex-col items-center text-center px-2 py-2">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3 border-2"
          style={{ backgroundColor: `${warnaBg}25`, borderColor: warnaBorder, color: warnaBorder }}
        >
          <QrCode size={24} />
        </div>

        <p className="text-[11px] uppercase tracking-widest font-semibold text-gray-500">
          Kartu Akses Tamu
        </p>
        <h3 className="text-xl font-bold mt-1 mb-3" style={{ color: warnaBorder }}>
          {guestPass.nama_tamu}
        </h3>

        <div
          className="bg-white p-3 rounded-2xl border-2 shadow-sm flex items-center justify-center"
          style={{ borderColor: warnaBorder }}
        >
          <svg
            width={200}
            height={200}
            viewBox={`0 0 ${totalModules} ${totalModules}`}
            shapeRendering="crispEdges"
            role="img"
            aria-label={`QR Code check-in untuk ${guestPass.nama_tamu}`}
          >
            <rect width={totalModules} height={totalModules} fill="#FFFFFF" />
            {matrix.map((row, rIdx) =>
              row.map((dark, cIdx) =>
                dark ? (
                  <rect
                    key={`${rIdx}-${cIdx}`}
                    x={cIdx + quietZone}
                    y={rIdx + quietZone}
                    width={1}
                    height={1}
                    fill="#111827"
                  />
                ) : null
              )
            )}
          </svg>
        </div>

        <div className="mt-4 w-full">
          {guestPass.is_checked_in ? (
            <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              <CheckCircle2 size={14} />
              <span>Sudah Check-in{formattedCheckIn ? ` • ${formattedCheckIn}` : ''}</span>
            </div>
          ) : (
            <p className="text-xs text-gray-600 leading-relaxed">
              Tunjukkan QR Code ini kepada petugas penerima tamu saat tiba di lokasi acara.
            </p>
          )}
        </div>
      </div>
    </Template>
  );
}
