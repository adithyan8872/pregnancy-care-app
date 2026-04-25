import React, { useState, useEffect } from 'react';
import { Phone, AlertCircle, MapPin } from 'lucide-react';

export default function Emergency() {
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => console.error(error)
      );
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-red-500 p-6 rounded-2xl text-white shadow-md">
        <div className="flex items-center gap-3 mb-2">
          <AlertCircle size={28} />
          <h2 className="text-2xl font-bold">Emergency SOS</h2>
        </div>
        <p className="opacity-90">Tap a button below to call immediately.</p>
      </div>

      <div className="space-y-3">
        <a href="tel:108" className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-red-100 hover:bg-red-50 transition-colors">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
               <Phone size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800">Ambulance</h3>
              <p className="text-sm text-gray-500">Call 108</p>
            </div>
          </div>
        </a>
        <a href="tel:9999999999" className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-pink-100 hover:bg-pink-50 transition-colors">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center">
               <Phone size={24} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800">My Doctor</h3>
              <p className="text-sm text-gray-500">Dr. Smith</p>
            </div>
          </div>
        </a>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
           <MapPin className="text-teal-500" />
           <h3 className="font-bold text-gray-800">Your Location</h3>
        </div>
        {location ? (
          <iframe 
            width="100%" 
            height="250" 
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            src={`https://maps.google.com/maps?q=${location.lat},${location.lng}&z=15&output=embed`}
          ></iframe>
        ) : (
          <div className="h-[250px] bg-gray-100 flex items-center justify-center text-gray-500 p-4 text-center">
            Getting your location... Make sure location services are enabled.
          </div>
        )}
      </div>
    </div>
  );
}
