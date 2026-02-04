//import React from 'react';
import { Smartphone, Download, MapPin, CheckCircle } from 'lucide-react';

export default function RiderDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-center">
      {/* Icona o Logo decorativo */}
      <div className="bg-blue-100 p-4 rounded-full mb-6">
        <Smartphone className="w-12 h-12 text-blue-600" />
      </div>

      {/* Testo Principale */}
      <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
        Pronto a scendere in strada? 
      </h1>
      
      <p className="text-lg text-gray-600 max-w-md mb-8">
        La tua avventura come rider inizia dall'app. Gestisci le consegne, monitora i guadagni e pianifica i tuoi turni in un tocco.
      </p>

      {/* Box Istruzioni */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10 w-full max-w-3xl">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-2" />
          <p className="text-sm font-semibold">Scarica l'App</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <MapPin className="w-6 h-6 text-red-500 mx-auto mb-2" />
          <p className="text-sm font-semibold">Accedi al Profilo</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <Download className="w-6 h-6 text-blue-500 mx-auto mb-2" />
          <p className="text-sm font-semibold">Inizia a Consegnare</p>
        </div>
      </div>

      {/* Bottoni Store */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button className="flex items-center justify-center px-8 py-3 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors">
          <span className="mr-2"></span> App Store
        </button>
        <button className="flex items-center justify-center px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
          <span className="mr-2">▶</span> Google Play
        </button>
      </div>

    
    </div>
  );
}