import React,{useMemo} from 'react'
import { useNavigate } from 'react-router-dom';
import { ReactTable } from '@/common'
import { localStorageKeys } from '@/utilities/constant';
import pathNames from '@/utilities/pathNames';

const narrationData = [
  {
    narrationName: 'A\\C Trf',
    type: 'Payment Bank',
    description: 'Being amount transfered to saving account',
    deactiveBy: '',
    deactiveDt: '',
    createdBy: 'ram',
    createDt: '12-02-2022',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    narrationName: 'Being Cash Deposited',
    type: 'Receipt Bank',
    description: 'Being cash deposited',
    deactiveBy: 'sushil',
    deactiveDt: '10-09-2017',
    createdBy: 'ram',
    createDt: '10-07-2017',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    narrationName: 'Cash Withdrawn',
    type: 'Payment Bank',
    description: 'Being cash withdrawn by chq.no.',
    deactiveBy: '',
    deactiveDt: '',
    createdBy: 'aish',
    createDt: '10-08-2017',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    narrationName: 'Rcd.Bank.',
    type: 'Receipt Bank',
    description: 'Being payment received by Chq.No. of',
    deactiveBy: 'sushil',
    deactiveDt: '12-02-2024',
    createdBy: 'aish',
    createDt: '20-08-2024',
    modifiedBy: '',
    modifiedDt: ''
  },
  {
    narrationName: 'Sale Bill',
    type: 'Sale',
    description: 'Bill no.:  Dt.:',
    deactiveBy: 'sa',
    deactiveDt: '12-02-2024',
    createdBy: '',
    createDt: '',
    modifiedBy: '',
    modifiedDt: ''
  }
];




const NarrationMaster = () => {
  const navigate = useNavigate()
  const columns = useMemo(() => [
    {
      accessorKey: 'narrationName',
      header: 'Narration Name',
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
      accessorKey: 'description',
      header: 'Description',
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
    navigate(pathNames.CreateOrEditNarration);
    sessionStorage.setItem(localStorageKeys.edit_mode, JSON.stringify({ mode: "create" }));
  }
  return (
    <ReactTable
     tableData={narrationData}
     columns={columns}
     isCreateVisible={true}
     onCreate={handleCreate}
     />
  )
}

export default NarrationMaster
