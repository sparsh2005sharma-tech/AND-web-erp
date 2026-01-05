import React,{useMemo} from 'react'
import { useNavigate } from 'react-router-dom';
import { ReactTable } from '../../../../../common'
import { localStorageKeys } from '../../../../../utilities/constant';
import pathNames from '../../../../../utilities/pathNames';

const costCenterGroupData = [
  {
    costCenterGroup: 'Abhishek',
    alias: 'Abhi',
    deactiveBy: '',
    deactiveDt: '',
    createdBy: 'ram',
    createDt: '12-02-2022',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    costCenterGroup: 'Company',
    alias: 'Cmp',
    deactiveBy: 'sushil',
    deactiveDt: '10-09-2017',
    createdBy: 'ram',
    createDt: '10-07-2017',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    costCenterGroup: 'Telephone',
    alias: '',
    deactiveBy: '',
    deactiveDt: '',
    createdBy: 'aish',
    createDt: '10-08-2017',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    costCenterGroup: 'Mobile',
    alias: '',
    deactiveBy: 'sushil',
    deactiveDt: '12-02-2024',
    createdBy: 'aish',
    createDt: '20-08-2024',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    costCenterGroup: 'Travel',
    alias: '',
    deactiveBy: 'sa',
    deactiveDt: '12-02-2024',
    createdBy: '',
    createDt: '',
    modifiedBy: '',
    modifiedDt: ''
  }
];




const CostCenterGroupMaster = () => {
  const navigate = useNavigate()
  const columns = useMemo(() => [
    {
      accessorKey: 'costCenterGroup',
      header: 'Cost Center (Group)',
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
    navigate(pathNames.CreateOrEditCostCenterGroup);
    sessionStorage.setItem(localStorageKeys.edit_mode, JSON.stringify({ mode: "create" }));
  }
  return (
    <ReactTable
     tableData={costCenterGroupData}
     columns={columns}
     isCreateVisible={true}
     onCreate={handleCreate}
     />
  )
}

export default CostCenterGroupMaster
