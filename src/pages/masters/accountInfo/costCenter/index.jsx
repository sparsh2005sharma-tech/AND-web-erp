import React,{useMemo} from 'react'
import { useNavigate } from 'react-router-dom';
import { ReactTable } from '@/common'
import { localStorageKeys } from '@/utilities/constant';
import pathNames from '@/utilities/pathNames';

const costCenterData = [
  {
    nameOfCostCenter: 'Mobile No 9695003388',
    alias: 'CNB',
    nameOfGroup: 'Mobile',
    remark: '',
    deactiveBy: '',
    deactiveDt: '',
    createdBy: 'ram',
    createDt: '12-02-2022',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    nameOfCostCenter: 'Mobile No 9695003300',
    alias: '',
    nameOfGroup: 'Abhishek',
    remark: '',
    deactiveBy: 'sushil',
    deactiveDt: '10-09-2017',
    createdBy: 'ram',
    createDt: '10-07-2017',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    nameOfCostCenter: 'Mobile No 9695007788',
    alias: '',
    nameOfGroup: 'Company',
    remark: 'Sanjay',
    deactiveBy: '',
    deactiveDt: '',
    createdBy: 'aish',
    createDt: '10-08-2017',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    nameOfCostCenter: 'Mobile No 9695008888',
    alias: '',
    nameOfGroup: 'Company',
    remark: 'Vijay',
    deactiveBy: 'sushil',
    deactiveDt: '12-02-2024',
    createdBy: 'aish',
    createDt: '20-08-2024',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    nameOfCostCenter: 'Up78 BR 1520',
    alias: '',
    nameOfGroup: 'Abhishek',
    remark: 'Bike',
    deactiveBy: 'sa',
    deactiveDt: '12-02-2024',
    createdBy: '',
    createDt: '',
    modifiedBy: '',
    modifiedDt: ''
  }
];



const CostCenterMaster = () => {
  const navigate = useNavigate()
  const columns = useMemo(() => [
    {
      accessorKey: 'nameOfCostCenter',
      header: 'Name of Cost Center',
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
      accessorKey: 'nameOfGroup',
      header: 'Name of Group',
      enableGrouping: false,
      enablePinning: false,
    },
    {
      accessorKey: 'remark',
      header: 'Remark',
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
      header: 'Deactive Date',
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
      header: 'Create Date',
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
      header: 'Modified Date',
      enableGrouping: false,
      enablePinning: false,
    },
  ], []);
  
  

  const handleCreate =()=>{
    navigate(pathNames.CreateOrEditCostCenter);
    sessionStorage.setItem(localStorageKeys.edit_mode, JSON.stringify({ mode: "create" }));
  }
  return (
    <ReactTable
     tableData={costCenterData}
     columns={columns}
     isCreateVisible={true}
     onCreate={handleCreate}
     />
  )
}

export default CostCenterMaster
