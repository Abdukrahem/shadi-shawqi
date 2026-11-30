import React,{createContext,useContext,useMemo,useState} from 'react';
const DiscoveryContext=createContext(null);
export function DiscoveryProvider({dishes,children}){
  const [selectedIds,setSelectedIds]=useState([]),[comparisonOpen,setComparisonOpen]=useState(false),[activeDishId,setActiveDishId]=useState(null),[notice,setNotice]=useState('');
  const byId=useMemo(()=>Object.fromEntries(dishes.map(d=>[d.id,d])),[dishes]);
  const toggle=id=>{
    if(selectedIds.includes(id)){setSelectedIds(ids=>ids.filter(v=>v!==id));setNotice('Dish removed from comparison.');}
    else if(selectedIds.length<3){setSelectedIds(ids=>[...ids,id]);setNotice(`${selectedIds.length+1} of 3 dishes selected for comparison.`);}
    else{setNotice('Compare up to 3 dishes. Remove one to add another.');setActiveDishId(null);setComparisonOpen(true);}
  };
  return <DiscoveryContext.Provider value={{dishes,byId,selectedIds,toggle,comparisonOpen,setComparisonOpen,activeDishId,setActiveDishId,notice,setNotice,clear:()=>{setSelectedIds([]);setNotice('Comparison cleared.');}}}>{children}<p className="sr-only" role="status">{notice}</p></DiscoveryContext.Provider>;
}
export const useDiscovery=()=>useContext(DiscoveryContext);
