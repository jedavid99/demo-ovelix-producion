import React, { useState } from 'react';
import { RefreshCw, LogOut, Smartphone } from 'lucide-react';
import { BsWhatsapp } from 'react-icons/bs';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Input } from '@/shared/components/ui/input';
import { CONNECTION_BENEFITS } from '../../constants/whatsapp/whatsapp.constants';

interface DisconnectedViewProps {
  qrCode: string | null;
  qrImageUrl: string | null;
  loading: boolean;
  connectionError: string | null;
  pairingCode: string | null;
  onGenerateQR: () => void;
  onRegenerateQR: () => void;
  onLogout: () => void;
  onRequestPairingCode: (phoneNumber: string) => void;
}

const DisconnectedView: React.FC<DisconnectedViewProps> = ({
  qrImageUrl, loading, connectionError, pairingCode,
  onGenerateQR, onRegenerateQR, onLogout, onRequestPairingCode
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [mode, setMode] = useState<'qr' | 'pairing'>('qr');

  return (
    <div className="h-full flex items-center justify-center p-4 md:p-6">
      <Card className="max-w-4xl w-full border shadow-sm overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-primary to-violet-500" />
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <BsWhatsapp className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">Mensajería · WhatsApp</p>
              <h2 className="text-[18px] font-bold tracking-tight text-foreground leading-none mt-0.5">Integración de WhatsApp</h2>
              <p className="text-[13px] text-muted-foreground mt-1">Integra WhatsApp en ovelix para comunicarte con tus clientes.</p>
            </div>
          </div>

          {connectionError && (
            <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {connectionError}
            </div>
          )}

          <div className="flex gap-1.5 mb-4">
            <Badge variant={mode === 'qr' ? 'default' : 'outline'} className="cursor-pointer text-xs" onClick={() => setMode('qr')}>QR Code</Badge>
            <Badge variant={mode === 'pairing' ? 'default' : 'outline'} className="cursor-pointer text-xs" onClick={() => setMode('pairing')}>Código de vinculación</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1.5fr] gap-4">
            <div className="rounded-xl border bg-muted/20 p-4 flex flex-col items-center">
              {mode === 'qr' ? (
                <>
                  <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground mb-3">Conectar con código QR</p>
                  {qrImageUrl ? (
                    <>
                      <div className="bg-card p-3 rounded-xl shadow-sm border">
                        <img src={qrImageUrl} alt="WhatsApp QR Code" className="w-40 h-40 object-contain" />
                      </div>
                      <p className="text-xs text-center mt-3 text-muted-foreground">Escanea con WhatsApp para vincular tu dispositivo.</p>
                      <div className="mt-3 flex gap-2 w-full">
                        <Button size="sm" className="flex-1 h-8 text-xs gap-1.5" onClick={onRegenerateQR}>
                          <RefreshCw className="w-3.5 h-3.5" /> Regenerar QR
                        </Button>
                        <Button size="sm" variant="outline" className="h-8 w-8 p-0" onClick={onLogout}>
                          <LogOut className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <div className="mt-3 w-full text-[11px] bg-card p-2.5 rounded-lg border">
                        <span className="font-semibold text-foreground">Instrucciones:</span>
                        <ol className="list-decimal list-inside text-muted-foreground mt-1 space-y-0.5">
                          <li>Abre WhatsApp → Ajustes</li>
                          <li>Dispositivos vinculados</li>
                          <li>Escanea el código QR</li>
                        </ol>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center py-6">
                      {loading ? (
                        <>
                          <RefreshCw className="w-8 h-8 animate-spin text-primary mb-3" />
                          <p className="text-xs text-muted-foreground">Conectando con WhatsApp...</p>
                        </>
                      ) : (
                        <>
                          <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center mb-3">
                            <BsWhatsapp className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <p className="text-xs text-muted-foreground mb-4 text-center">Presiona el botón para generar el código QR</p>
                          <Button size="sm" className="h-8 text-xs" onClick={onGenerateQR}>Generar QR</Button>
                        </>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground mb-3">Conectar con teléfono</p>
                  {pairingCode ? (
                    <div className="flex flex-col items-center py-4">
                      <Smartphone className="w-8 h-8 text-primary mb-3" />
                      <p className="text-xs text-muted-foreground mb-2">Ingresa este código en WhatsApp:</p>
                      <div className="bg-card px-6 py-3 rounded-lg border-2 border-primary mb-3">
                        <span className="text-xl font-bold tracking-widest text-foreground font-mono">{pairingCode}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground text-center">Ajustes → Dispositivos vinculados → Vincular con número</p>
                      <Button size="sm" variant="outline" className="mt-4 h-8 text-xs gap-1.5" onClick={onRegenerateQR}>
                        <RefreshCw className="w-3.5 h-3.5" /> Generar nuevo código
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center w-full py-4">
                      <Smartphone className="w-8 h-8 text-primary mb-3" />
                      <p className="text-xs text-muted-foreground mb-4 text-center">Ingresa tu número con código de país.</p>
                      <Input type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Ej: 541234567890" className="h-8 text-xs mb-3" disabled={loading} />
                      <Button size="sm" className="w-full h-8 text-xs gap-1.5" onClick={() => onRequestPairingCode(phoneNumber)} disabled={loading || !phoneNumber}>
                        {loading ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Conectando...</> : 'Obtener código'}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>

            <div>
              <p className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground mb-3">Beneficios</p>
              <div className="space-y-2">
                {CONNECTION_BENEFITS.map((benefit, i) => {
                  const Icon = benefit.icon;
                  return (
                    <div key={i} className="flex items-start gap-3 rounded-xl border bg-card p-3">
                      <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-foreground">{benefit.title}</h4>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{benefit.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DisconnectedView;
