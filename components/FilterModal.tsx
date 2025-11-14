import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  sage: '#B2C4B2',
  cream: '#F7F5F2',
  charcoal: '#4A4A4A',
  white: '#FFFFFF',
  lightGrey: '#F5F5F5',
  border: '#E0E0E0',
};

export interface FilterState {
  categories: string[];
  genders: string[];
  ageRanges: string[];
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterState;
  onApply: (filters: FilterState) => void;
}

const categories = ['Pajamas', 'Bodysuits', 'Dresses', 'Tops', 'Bottoms', 'Two-Piece Sets', 'Outerwear', 'Rompers'];
const genders = ['Girls', 'Boys', 'Unisex'];
const ageRanges = ['0-2y', '3-6y', '7-8y'];

export default function FilterModal({ visible, onClose, filters, onApply }: FilterModalProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);
  const [expandedSection, setExpandedSection] = useState<string | null>('Category');

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const toggleFilter = (type: keyof FilterState, value: string) => {
    setLocalFilters((prev) => {
      const current = prev[type];
      const isSelected = current.includes(value);

      return {
        ...prev,
        [type]: isSelected
          ? current.filter((item) => item !== value)
          : [...current, value],
      };
    });
  };

  const handleApply = () => {
    onApply(localFilters);
    onClose();
  };

  const handleReset = () => {
    setLocalFilters({ categories: [], genders: [], ageRanges: [] });
  };

  const activeFilterCount =
    localFilters.categories.length + localFilters.genders.length + localFilters.ageRanges.length;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={28} color={COLORS.charcoal} />
            </TouchableOpacity>
            <Text style={styles.title}>Filters</Text>
            <TouchableOpacity onPress={handleReset}>
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Category Section */}
            <View style={styles.section}>
              <TouchableOpacity
                style={styles.sectionHeader}
                onPress={() => toggleSection('Category')}
                activeOpacity={0.7}
              >
                <Text style={styles.sectionTitle}>Category</Text>
                <Ionicons
                  name={expandedSection === 'Category' ? 'chevron-up' : 'chevron-down'}
                  size={24}
                  color={COLORS.charcoal}
                />
              </TouchableOpacity>
              {expandedSection === 'Category' && (
                <View style={styles.optionsContainer}>
                  {categories.map((category) => (
                    <TouchableOpacity
                      key={category}
                      style={styles.optionButton}
                      onPress={() => toggleFilter('categories', category)}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          localFilters.categories.includes(category) && styles.checkboxSelected,
                        ]}
                      >
                        {localFilters.categories.includes(category) && (
                          <Ionicons name="checkmark" size={16} color={COLORS.white} />
                        )}
                      </View>
                      <Text style={styles.optionText}>{category}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Gender Section */}
            <View style={styles.section}>
              <TouchableOpacity
                style={styles.sectionHeader}
                onPress={() => toggleSection('Gender')}
                activeOpacity={0.7}
              >
                <Text style={styles.sectionTitle}>Gender</Text>
                <Ionicons
                  name={expandedSection === 'Gender' ? 'chevron-up' : 'chevron-down'}
                  size={24}
                  color={COLORS.charcoal}
                />
              </TouchableOpacity>
              {expandedSection === 'Gender' && (
                <View style={styles.optionsContainer}>
                  {genders.map((gender) => (
                    <TouchableOpacity
                      key={gender}
                      style={styles.optionButton}
                      onPress={() => toggleFilter('genders', gender)}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          localFilters.genders.includes(gender) && styles.checkboxSelected,
                        ]}
                      >
                        {localFilters.genders.includes(gender) && (
                          <Ionicons name="checkmark" size={16} color={COLORS.white} />
                        )}
                      </View>
                      <Text style={styles.optionText}>{gender}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Age Section */}
            <View style={styles.section}>
              <TouchableOpacity
                style={styles.sectionHeader}
                onPress={() => toggleSection('Age')}
                activeOpacity={0.7}
              >
                <Text style={styles.sectionTitle}>Age</Text>
                <Ionicons
                  name={expandedSection === 'Age' ? 'chevron-up' : 'chevron-down'}
                  size={24}
                  color={COLORS.charcoal}
                />
              </TouchableOpacity>
              {expandedSection === 'Age' && (
                <View style={styles.optionsContainer}>
                  {ageRanges.map((age) => (
                    <TouchableOpacity
                      key={age}
                      style={styles.optionButton}
                      onPress={() => toggleFilter('ageRanges', age)}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          localFilters.ageRanges.includes(age) && styles.checkboxSelected,
                        ]}
                      >
                        {localFilters.ageRanges.includes(age) && (
                          <Ionicons name="checkmark" size={16} color={COLORS.white} />
                        )}
                      </View>
                      <Text style={styles.optionText}>{age}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.applyButton} onPress={handleApply} activeOpacity={0.8}>
              <Text style={styles.applyButtonText}>
                Apply Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.charcoal,
  },
  resetText: {
    fontSize: 16,
    color: COLORS.sage,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.charcoal,
  },
  optionsContainer: {
    marginTop: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: COLORS.sage,
    borderColor: COLORS.sage,
  },
  optionText: {
    fontSize: 15,
    color: COLORS.charcoal,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  applyButton: {
    backgroundColor: COLORS.sage,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
});
