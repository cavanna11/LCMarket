"use client";

import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WhatsAppButtonProps {
  phoneNumber: string;
  productName?: string;
  size?: string;
  color?: string;
  entrepreneurName?: string;
  variant?: "default" | "large";
  className?: string;
}

export function WhatsAppButton({
  phoneNumber,
  productName,
  size,
  color,
  entrepreneurName,
  variant = "default",
  className = "",
}: WhatsAppButtonProps) {
  const buildMessage = () => {
    let message = `Hola! Vi tu producto en LC Market y me interesa:\n\n`;
    if (productName) message += `Producto: ${productName}\n`;
    if (size) message += `Talle: ${size}\n`;
    if (color) message += `Color: ${color}\n`;
    message += `\n¿Tenés disponibilidad? ¿Cómo coordino el pago y la entrega?`;
    return encodeURIComponent(message);
  };

  const buildGeneralMessage = () => {
    let message = `Hola! Vi tu emprendimiento en LC Market`;
    if (entrepreneurName) message += ` (${entrepreneurName})`;
    message += ` y me gustaría consultarte sobre tus productos.`;
    return encodeURIComponent(message);
  };

  const cleanNumber = phoneNumber.replace(/[^0-9+]/g, "").replace(/^\+/, "");
  const message = productName ? buildMessage() : buildGeneralMessage();
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${message}`;

  if (variant === "large") {
    return (
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={className}>
        <Button
          size="lg"
          className="w-full bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold text-base h-12 whatsapp-pulse cursor-pointer"
        >
          <MessageCircle className="h-5 w-5 mr-2" />
          Pedir por WhatsApp
        </Button>
      </a>
    );
  }

  return (
    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={className}>
      <Button
        size="sm"
        className="bg-[#25D366] hover:bg-[#20BD5A] text-white font-medium cursor-pointer"
      >
        <MessageCircle className="h-4 w-4 mr-1.5" />
        WhatsApp
      </Button>
    </a>
  );
}
