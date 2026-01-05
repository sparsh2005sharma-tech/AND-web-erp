import React,{useMemo} from 'react'
import { useNavigate } from 'react-router-dom';
import { ReactTable } from '@/common'
import { localStorageKeys } from '@/utilities/constant';
import pathNames from '@/utilities/pathNames';

const dummyData = [
  {
    nameOfClass: "Boot",
    alias: "LU",
    type: "Finished",
    prnOrd: 10,
    deactiveBy: "",
    deactiveDt: "",
    createdBy: "ram",
    createDt: "12-02-2022",
    modifiedBy: "",
    modifiedDt: ""
  },
  {
    nameOfClass: "Elastic",
    alias: "",
    type: "Raw Material",
    prnOrd: 20,
    deactiveBy: "sushil",
    deactiveDt: "10-09-2017",
    createdBy: "ram",
    createDt: "10-07-2017",
    modifiedBy: "",
    modifiedDt: ""
  },
  {
    nameOfClass: "Fashion Shoes",
    alias: "",
    type: "Finished",
    prnOrd: 45,
    deactiveBy: "",
    deactiveDt: "",
    createdBy: "aish",
    createDt: "10-08-2017",
    modifiedBy: "",
    modifiedDt: ""
  },
  {
    nameOfClass: "Fittings",
    alias: "",
    type: "Raw Material",
    prnOrd: 80,
    deactiveBy: "sushil",
    deactiveDt: "12-02-2024",
    createdBy: "aish",
    createDt: "20-08-2024",
    modifiedBy: "",
    modifiedDt: ""
  },
  {
    nameOfClass: "Insole",
    alias: "",
    type: "Semi-Finished",
    prnOrd: 75,
    deactiveBy: "",
    deactiveDt: "",
    createdBy: "sa",
    createDt: "12-02-2024",
    modifiedBy: "",
    modifiedDt: ""
  }
];



const MasterClassProductMaster = () => {
  const navigate = useNavigate()
  const columns = useMemo(() => [
    {
      accessorKey: 'nameOfClass',
      header: 'Name of Class',
      enableGrouping: false,
      enablePinning: false,
    },
    {
      accessorKey: 'alias',
      header: 'Alias',
      enableGrouping: false,
      enablePinning: false,
    },
    {
      accessorKey: 'type',
      header: 'Type',
      enableGrouping: false,
      enablePinning: false,
    },
    {
      accessorKey: 'prnOrd',
      header: 'Prn. Ord.',
      enableGrouping: false,
      enablePinning: false,
    },
    {
      accessorKey: 'deactiveBy',
      header: 'Deactive By',
      enableGrouping: false,
      enablePinning: false,
    },
    {
      accessorKey: 'deactiveDt',
      header: 'Deactive Dt.',
      enableGrouping: false,
      enablePinning: false,
    },
    {
      accessorKey: 'createdBy',
      header: 'Created By',
      enableGrouping: false,
      enablePinning: false,
    },
    {
      accessorKey: 'createDt',
      header: 'Create Dt.',
      enableGrouping: false,
      enablePinning: false,
    },
    {
      accessorKey: 'modifiedBy',
      header: 'Modified By',
      enableGrouping: false,
      enablePinning: false,
    },
    {
      accessorKey: 'modifiedDt',
      header: 'Modified Dt.',
      enableGrouping: false,
      enablePinning: false,
    }
  ], []);
  

  const handleCreate =()=>{
    navigate(pathNames.CreateOrEditArea);
    sessionStorage.setItem(localStorageKeys.edit_mode, JSON.stringify({ mode: "create" }));
  }
  return (
    <ReactTable
     tableData={dummyData}
     columns={columns}
     isCreateVisible={true}
     onCreate={handleCreate}
     />
  )
}

export default MasterClassProductMaster
