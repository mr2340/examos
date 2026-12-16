import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ExamOSOverview from '../../../components/ExamOS/ExamOSOverview';

export default function ExamOSRoutes() {
  return (
    <Routes>
      <Route path="*" element={<ExamOSOverview />} />
    </Routes>
  );
}

