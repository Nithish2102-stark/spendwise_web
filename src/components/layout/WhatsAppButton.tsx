import { FaWhatsapp } from 'react-icons/fa'

const whatsappUrl =
  'https://wa.me/918438128409?text=Hello%2C%20I%20visited%20the%20SpendWise%20website%20and%20would%20like%20to%20know%20more.'

export default function WhatsAppButton() {
  return (
    <a
      aria-label="Chat with SpendWise on WhatsApp"
      className="whatsapp-float"
      href={whatsappUrl}
      rel="noopener noreferrer"
      target="_blank"
    >
      <FaWhatsapp aria-hidden="true" size={29} />
    </a>
  )
}
