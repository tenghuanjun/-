import React, { useState } from 'react';
import { HashRouter, Routes, Route, useNavigate } from 'react-router-dom';
import Home from './Home';
import { SelectProduct } from './components/SelectProduct';
import CustomerFollow from './components/CustomerFollow';
import CustomerDetail from './components/CustomerDetail';
import { CustomerEdit } from './components/CustomerEdit';
import { SelectedProduct } from './types';

// Helper component to bridge SelectProduct and Router
// Ensures that we pass the correct prop 'initialSelectedProducts' expected by SelectProduct.tsx
const SelectProductPage = ({ 
  onConfirm, 
  initialSelected 
}: { 
  onConfirm: (selected: SelectedProduct[]) => void,
  initialSelected: SelectedProduct[]
}) => {
  const navigate = useNavigate();
  return (
    <SelectProduct 
      initialSelectedProducts={initialSelected} 
      onConfirm={(selected) => {
        onConfirm(selected);
        navigate(-1);
      }}
      onCancel={() => navigate(-1)}
    />
  );
};

export default function App() {
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([
    { "id": "c_02", "name": "马卡龙" },
    { "id": "c_10", "name": "紫金" },
    { "id": "s_02", "name": "大理石" },
    { "id": "a_01", "name": "手绘系列" }
  ]);

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home selectedProducts={selectedProducts} />} />
        <Route 
          path="/select" 
          element={
            <SelectProductPage 
              onConfirm={setSelectedProducts} 
              initialSelected={selectedProducts} 
            />
          } 
        />
        <Route path="/follow" element={<CustomerFollow />} />
        <Route path="/detail" element={<CustomerDetail />} />
        <Route 
          path="/edit" 
          element={
            <CustomerEdit 
              onBack={() => window.history.back()} 
              onSave={(data) => {
                console.log('Saving customer data:', data);
                window.history.back();
              }} 
            />
          } 
        />
      </Routes>
    </HashRouter>
  );
}