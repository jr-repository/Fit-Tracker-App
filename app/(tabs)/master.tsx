import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import ExerciseManager from '../../src/components/master/ExerciseManager';
import FoodManager from '../../src/components/master/FoodManager';
import GoalForm from '../../src/components/master/GoalForm';
import MealPlanManager from '../../src/components/master/MealPlanManager';
import ProfileForm from '../../src/components/master/ProfileForm';
import WorkoutPlanManager from '../../src/components/master/WorkoutPlanManager';

const TABS = ['Profil', 'Tujuan', 'Makanan', 'Jdwl Makan', 'Latihan', 'Jdwl Latihan'];

export default function MasterDataScreen() {
  const [activeTab, setActiveTab] = useState('Profil');

  return (
    <View style={tw`flex-1 bg-[#0B1228]`}>
      
      {/* HEADER: Image Background & Glassmorphism */}
      <View style={tw`relative pt-14 pb-4 px-5 rounded-b-[32px] overflow-hidden shadow-lg z-10`}>
        <Image 
          source={{ uri: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=800&auto=format&fit=crop' }}
          style={tw`absolute inset-0 w-full h-full`}
          resizeMode="cover"
        />
        <View style={tw`absolute inset-0 bg-[#0B1228]/85`} />

        <View style={tw`relative z-10 flex-row items-center mb-6`}>
          <View style={tw`w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mr-4 backdrop-blur-md border border-white/20`}>
            <Ionicons name="server" size={24} color="#3b82f6" />
          </View>
          <View>
            <Text style={tw`text-2xl font-extrabold text-white`}>Master Data</Text>
            <Text style={tw`text-xs text-gray-300 mt-0.5`}>Kelola Profil, Nutrisi & Latihan</Text>
          </View>
        </View>
        
        {/* TAB NAVIGATION */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw`relative z-10 flex-row mb-2`}>
          {TABS.map(tab => (
            <TouchableOpacity 
              key={tab} 
              onPress={() => setActiveTab(tab)}
              style={tw`px-4 py-2 mr-2 rounded-xl border ${activeTab === tab ? 'bg-[#3b82f6] border-[#3b82f6]' : 'bg-white/5 border-white/10'}`}
            >
              <Text style={tw`text-xs font-bold ${activeTab === tab ? 'text-white' : 'text-gray-400'}`}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={tw`flex-1`} contentContainerStyle={tw`p-5 pb-24`} showsVerticalScrollIndicator={false}>
        {activeTab === 'Profil' && <ProfileForm />}
        {activeTab === 'Tujuan' && <GoalForm />}
        {activeTab === 'Makanan' && <FoodManager />}
        {activeTab === 'Jdwl Makan' && <MealPlanManager />}
        {activeTab === 'Latihan' && <ExerciseManager />}
        {activeTab === 'Jdwl Latihan' && <WorkoutPlanManager />}
      </ScrollView>
    </View>
  );
}