import React from 'react';

export default function Health() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Health & Wellness</h2>

      <div className="bg-white rounded-2xl shadow-sm border border-pink-100 overflow-hidden">
        <div className="bg-teal-500 p-4 text-white">
          <h3 className="text-lg font-bold">Diet Plan</h3>
          <p className="opacity-90 text-sm">Nourish yourself and your baby</p>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-xl">🥕</div>
            <div>
               <p className="font-semibold text-gray-800">Folic Acid Rich Foods</p>
               <p className="text-xs text-gray-500">Spinach, broccoli, citrus fruits</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl">🐟</div>
            <div>
               <p className="font-semibold text-gray-800">Omega-3 Fatty Acids</p>
               <p className="text-xs text-gray-500">Salmon, walnuts, chia seeds</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-red-50 rounded-2xl shadow-sm border border-red-100 p-6">
        <h3 className="text-lg font-bold text-red-700 mb-2">Anti-Anemia Guide</h3>
        <p className="text-sm text-red-600 mb-4">Iron deficiency is common during pregnancy. Boost your intake!</p>
        <ul className="text-sm text-red-800 list-disc list-inside space-y-1">
           <li>Eat iron-rich foods with Vitamin C for better absorption.</li>
           <li>Include lean red meat, poultry, and fish.</li>
           <li>Take your prescribed iron supplements regularly.</li>
        </ul>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-pink-100 p-6">
         <h3 className="text-lg font-bold text-gray-800 mb-4">Safe Exercises</h3>
         <div className="space-y-4">
            <div className="flex gap-4 items-center">
               <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">🚶‍♀️</div>
               <div>
                  <h4 className="font-semibold text-gray-800">Brisk Walking</h4>
                  <p className="text-xs text-gray-500">30 mins daily. Great for cardiovascular health.</p>
               </div>
            </div>
            <div className="flex gap-4 items-center">
               <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">🧘‍♀️</div>
               <div>
                  <h4 className="font-semibold text-gray-800">Prenatal Yoga</h4>
                  <p className="text-xs text-gray-500">Improves flexibility and reduces stress.</p>
               </div>
            </div>
         </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-pink-100 p-6">
         <h3 className="text-lg font-bold text-gray-800 mb-4">Educational Video</h3>
         <div className="relative w-full pb-[56.25%] h-0 rounded-xl overflow-hidden">
            <iframe 
               className="absolute top-0 left-0 w-full h-full"
               src="https://www.youtube.com/embed/j_ZfE3t027E" 
               title="Pregnancy Exercise Video" 
               frameBorder="0" 
               allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
               allowFullScreen
            ></iframe>
         </div>
      </div>
    </div>
  );
}
