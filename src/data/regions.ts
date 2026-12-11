import {LocalizedText} from '../types';

export interface RegionOption {
  id: string;
  name: LocalizedText;
  districts: LocalizedText[];
}

export const UZBEKISTAN_REGIONS: RegionOption[] = [
  {
    id: 'tashkent-city',
    name: {uz: 'Toshkent shahri', ru: 'г. Ташкент', en: 'Tashkent City'},
    districts: [
      {uz: 'Yunusobod tumani', ru: 'Юнусабадский район', en: 'Yunusabad District'},
      {uz: 'Mirzo Ulug‘bek tumani', ru: 'Мирзо-Улугбекский район', en: 'Mirzo Ulugbek District'},
      {uz: 'Chilonzor tumani', ru: 'Чиланзарский район', en: 'Chilanzar District'},
      {uz: 'Yakkasaroy tumani', ru: 'Яккасарайский район', en: 'Yakkasaray District'},
      {uz: 'Shayxontohur tumani', ru: 'Шайхантахурский район', en: 'Shaykhontohur District'},
      {uz: 'Mirobod tumani', ru: 'Мирабадский район', en: 'Mirabad District'},
    ],
  },
  {
    id: 'tashkent-region',
    name: {uz: 'Toshkent viloyati', ru: 'Ташкентская область', en: 'Tashkent Region'},
    districts: [
      {uz: 'Chirchiq shahri', ru: 'г. Чирчик', en: 'Chirchik'},
      {uz: 'Olmaliq shahri', ru: 'г. Алмалык', en: 'Almalyk'},
      {uz: 'Qibray tumani', ru: 'Кибрайский район', en: 'Kibray District'},
      {uz: 'Zangiota tumani', ru: 'Зангиатинский район', en: 'Zangiota District'},
    ],
  },
  {
    id: 'samarkand',
    name: {uz: 'Samarqand viloyati', ru: 'Самаркандская область', en: 'Samarkand Region'},
    districts: [
      {uz: 'Samarqand shahri', ru: 'г. Самарканд', en: 'Samarkand City'},
      {uz: 'Urgut tumani', ru: 'Ургутский район', en: 'Urgut District'},
      {uz: 'Kattaqo‘rg‘on', ru: 'Каттакурган', en: 'Kattakurgan'},
    ],
  },
  {
    id: 'bukhara',
    name: {uz: 'Buxoro viloyati', ru: 'Бухарская область', en: 'Bukhara Region'},
    districts: [
      {uz: 'Buxoro shahri', ru: 'г. Бухара', en: 'Bukhara City'},
      {uz: 'G‘ijduvon tumani', ru: 'Гиждуванский район', en: 'Gijduvan District'},
      {uz: 'Kogon shahri', ru: 'г. Каган', en: 'Kagan'},
    ],
  },
  {
    id: 'fergana',
    name: {uz: 'Farg‘ona viloyati', ru: 'Ферганская область', en: 'Fergana Region'},
    districts: [
      {uz: 'Farg‘ona shahri', ru: 'г. Фергана', en: 'Fergana City'},
      {uz: 'Qo‘qon shahri', ru: 'г. Коканд', en: 'Kokand'},
      {uz: 'Marg‘ilon shahri', ru: 'г. Маргилан', en: 'Margilan'},
    ],
  },
  {
    id: 'andijan',
    name: {uz: 'Andijon viloyati', ru: 'Андижанская область', en: 'Andijan Region'},
    districts: [
      {uz: 'Andijon shahri', ru: 'г. Андижан', en: 'Andijan City'},
      {uz: 'Asaka tumani', ru: 'Асакинский район', en: 'Asaka District'},
      {uz: 'Shahrixon tumani', ru: 'Шахриханский район', en: 'Shahrikhan District'},
    ],
  },
  {
    id: 'namangan',
    name: {uz: 'Namangan viloyati', ru: 'Наманганская область', en: 'Namangan Region'},
    districts: [
      {uz: 'Namangan shahri', ru: 'г. Наманган', en: 'Namangan City'},
      {uz: 'Chust tumani', ru: 'Чустский район', en: 'Chust District'},
    ],
  },
  {
    id: 'khorezm',
    name: {uz: 'Xorazm viloyati', ru: 'Хорезмская область', en: 'Khorezm Region'},
    districts: [
      {uz: 'Urganch shahri', ru: 'г. Ургенч', en: 'Urgench'},
      {uz: 'Xiva shahri', ru: 'г. Хива', en: 'Khiva'},
    ],
  },
];
