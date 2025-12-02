
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import UpdateCard from './components/UpdateCard';
import PenaltyCard from './components/PenaltyCard';
import LoadingSpinner from './components/LoadingSpinner';
import { Category, RegulatoryUpdate, PenaltyRecord } from './types';
import { fetchRegulatoryUpdates } from './services/geminiService';
import { CATEGORIES } from './constants';

type Tab = 'updates' | 'penalties';

const App: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<Category>('comprehensive');
  const [email, setEmail] = useState<string>('');
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [isWeeklySubscribed, setIsWeeklySubscribed] = useState<boolean>(true);
  
  const [updates, setUpdates] = useState<RegulatoryUpdate[]>([]);
  const [penalties, setPenalties] = useState<PenaltyRecord[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('updates');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Date range state: default to past 7 days
  const [startDate, setStartDate] = useState<string>(() => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });

  const loadUpdates = async () => {
    setIsLoading(true);
    try {
      // Clear previous data to indicate loading fresh content
      setUpdates([]);
      setPenalties([]);
      
      const data = await fetchRegulatoryUpdates(selectedCategory, startDate, endDate);
      setUpdates(data.updates);
      setPenalties(data.penalties);
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUpdates();
  }, [selectedCategory]); 

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      // 模擬訂閱 API 呼叫
      setTimeout(() => {
        setIsSubscribed(true);
        setEmail('');
      }, 500);
    }
  };

  const handleExportJson = () => {
    const dataStr = JSON.stringify({ category: selectedCategory, range: { startDate, endDate }, updates, penalties }, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `regulatory_data_${selectedCategory}_${startDate}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      loadUpdates();
    }
  };

  const currentCategoryName = CATEGORIES.find(c => c.id === selectedCategory)?.name;

  return (
    <div className="min-h-screen bg-gray-100 font-sans flex flex-col">
      <Header />
      
      <div className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-6">
        {/* Left Sidebar */}
        <Sidebar 
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          email={email}
          setEmail={setEmail}
          isSubscribed={isSubscribed}
          isWeeklySubscribed={isWeeklySubscribed}
          setIsWeeklySubscribed={setIsWeeklySubscribed}
          onSubscribe={handleSubscribe}
        />

        {/* Main Content */}
        <main className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6 min-h-[500px]">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{currentCategoryName}動態</h2>
                <p className="text-sm text-gray-500 mt-1">AI 自動彙整指定期間的最新修正與裁罰資訊</p>
              </div>
              
              {/* Date Range & Search Controls */}
              <div className="flex flex-wrap items-end gap-3 w-full md:w-auto bg-gray-50 p-3 rounded-lg border border-gray-200">
                <div className="flex flex-col">
                  <label htmlFor="start-date" className="text-xs font-semibold text-gray-500 mb-1">開始日期</label>
                  <input 
                    type="date" 
                    id="start-date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-brand-primary outline-none text-gray-700"
                  />
                </div>
                <div className="flex flex-col">
                  <label htmlFor="end-date" className="text-xs font-semibold text-gray-500 mb-1">結束日期</label>
                  <input 
                    type="date" 
                    id="end-date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-brand-primary outline-none text-gray-700"
                  />
                </div>
                <button 
                  onClick={loadUpdates}
                  disabled={isLoading}
                  className="bg-brand-primary hover:bg-blue-600 text-white px-4 py-1.5 rounded text-sm font-medium transition-colors shadow-sm flex items-center h-[34px] disabled:opacity-50"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  搜尋
                </button>
              </div>
            </div>

            {/* Tabs & Actions */}
            <div className="flex justify-between items-center">
              <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-full md:w-auto inline-flex">
                <button
                  onClick={() => setActiveTab('updates')}
                  className={`flex-1 md:flex-none px-4 py-2 text-sm font-medium rounded-md transition-all ${
                    activeTab === 'updates'
                      ? 'bg-white text-brand-primary shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  最新法規
                </button>
                <button
                  onClick={() => setActiveTab('penalties')}
                  className={`flex-1 md:flex-none px-4 py-2 text-sm font-medium rounded-md transition-all ${
                    activeTab === 'penalties'
                      ? 'bg-white text-red-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  裁罰案例
                </button>
              </div>
              
              {(updates.length > 0 || penalties.length > 0) && (
                <button 
                  onClick={handleExportJson}
                  className="text-gray-500 hover:text-gray-700 text-sm flex items-center px-3 py-1 border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                  title="匯出資料 (JSON)"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  匯出
                </button>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="h-64 flex flex-col items-center justify-center">
              <LoadingSpinner />
              <p className="text-gray-500 mt-4 text-sm">AI 正在掃描 {startDate} 至 {endDate} 的政府公報與裁罰書...</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {activeTab === 'updates' ? (
                updates.length > 0 ? (
                  updates.map((update, index) => (
                    <UpdateCard key={index} update={update} />
                  ))
                ) : (
                  <div className="text-center text-gray-500 py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                    <p>在此期間（{startDate} ~ {endDate}）暫無重大法規異動資料。</p>
                    <button onClick={loadUpdates} className="text-brand-primary text-sm mt-2 hover:underline">重新整理</button>
                  </div>
                )
              ) : (
                penalties.length > 0 ? (
                  penalties.map((record, index) => (
                    <PenaltyCard key={index} record={record} />
                  ))
                ) : (
                  <div className="text-center text-gray-500 py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                    <p>在此期間（{startDate} ~ {endDate}）暫無重大裁罰案件。</p>
                    <button onClick={loadUpdates} className="text-brand-primary text-sm mt-2 hover:underline">重新整理</button>
                  </div>
                )
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
