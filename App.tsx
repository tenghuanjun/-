
import React, { useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Home from './Home';
import SelectProduct from './SelectProduct';
import CustomerFollow from './components/CustomerFollow';
import CustomerDetail from './components/CustomerDetail';
import { SelectedProduct } from './types';

export default function App() {
  // State initialized as requested with the specific object array
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([
    { "id": "c_02", "name": "马卡龙" },
    { "id": "c_10", "name": "紫金" },
    { "id": "s_02", "name": "大理石" },
    { "id": "a_01", "name": "手绘系列" }
  ]);

  return (
    <HashRouter>
      <Routes>
        <Route 
          path="/" 
          element={
            <Home 
              selectedProducts={selectedProducts} 
            />
          } 
        />
        <Route 
          path="/select" 
          element={
            <SelectProduct 
              initialSelected={selectedProducts} 
              onConfirm={setSelectedProducts} 
            />
          } 
        />
        <Route 
          path="/follow" 
          element={
            <CustomerFollow />
          } 
        />
        <Route 
          path="/detail" 
          element={
            <CustomerDetail />
          } 
        />
      </Routes>
    </HashRouter>
  );
}
