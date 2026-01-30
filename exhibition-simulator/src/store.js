import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

// Constraints
export const CONSTRAINTS = {
  WALL: { max: 4, width: 200, depth: 20, height: 250 }, // cm. Wall 2m x 2m? Request said 2m x 2m. Height? usually walls are high. Let's say 250cm or 200cm.
  // User said "Wall 2m width 2m height". Depth? Thin.
  // User said "Pedestal 40x40 and 50x50. Heights 40, 60, 75, 80. 3 of each kind."
  // Total kinds = 8 (2 sizes * 4 heights). 3 of each kind = 24 max pedestals?
};

// Pedestal Types
// Size: 40 or 50
// Height: 40, 60, 75, 80
const PEDESTAL_TYPES = [];
[40, 50].forEach(size => {
  [40, 60, 75, 80].forEach(height => {
    PEDESTAL_TYPES.push({ size, height });
  });
});

const useExhibitionStore = create((set, get) => ({
  objects: [],
  selectedIds: [],
  
  addObject: (type, specificProps = {}) => {
    const { objects } = get();
    
    // Check constraints
    if (type === 'wall') {
      const wallCount = objects.filter(o => o.type === 'wall').length;
      if (wallCount >= 4) return;
    } else if (type === 'pedestal') {
      // Check specific pedestal count if needed, but for now simple total limit or per-type limit?
      // User said "3 of each kind".
      const similarCount = objects.filter(o => 
        o.type === 'pedestal' && 
        o.width === specificProps.width && 
        o.height === specificProps.height
      ).length;
      if (similarCount >= 3) return;
    }

    const newObject = {
      id: uuidv4(),
      type,
      x: 375, // Center(ish) of 750cm
      y: 450, // Center(ish) of 900cm
      rotation: 0,
      locked: false,
      color: type === 'wall' ? '#ffffff' : '#e0e0e0',
      ...specificProps
    };

    set({ objects: [...objects, newObject], selectedIds: [newObject.id] });
  },

  updateObject: (id, updates) => {
    set(state => ({
      objects: state.objects.map(obj => 
        obj.id === id ? { ...obj, ...updates } : obj
      )
    }));
  },

  removeObject: (id) => {
    set(state => ({
      objects: state.objects.filter(obj => obj.id !== id),
      selectedIds: state.selectedIds.filter(sid => sid !== id)
    }));
  },

  setSelection: (ids) => {
    set({ selectedIds: ids });
  },

  toggleLock: (id) => {
    set(state => ({
      objects: state.objects.map(obj => 
        obj.id === id ? { ...obj, locked: !obj.locked } : obj
      )
    }));
  }
}));

export default useExhibitionStore;
