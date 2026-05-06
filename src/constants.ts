export type TaskType = 'Classification' | 'Regression' | 'Clustering' | 'Other';
export type AttributeType = 'Categorical' | 'Numerical' | 'Mixed' | 'Integer' | 'Real';
export type AreaType = 'Biology' | 'Business' | 'Health' | 'Social Science' | 'Physical Science' | 'Engine' | 'Other';

export interface Attribute {
  name: string;
  type: AttributeType;
  description: string;
}

export interface Dataset {
  id: string;
  name: string;
  description: string;
  abstract: string;
  task: TaskType;
  attributeType: AttributeType;
  instancesCount: number;
  featuresCount: number;
  area: AreaType;
  year: number;
  visibility: 'Public' | 'Private';
  doi: string;
  donatedBy: string;
  citation: string;
  attributes: Attribute[];
  sampleData?: string[][]; // Rows of first few features
  imageUrl?: string;
  author_id?: number | string;
  ethicalClearance?: string;
  ethicalStatement?: string;
}

export const DATASETS: Dataset[] = [
  {
    id: 'iris',
    name: 'Iris',
    imageUrl: 'https://images.unsplash.com/photo-1599305090598-fe179d501c27?auto=format&fit=crop&q=80&w=400',
    description: 'This is perhaps the best known database to be found in the pattern recognition literature. The data set contains 3 classes of 50 instances each, where each class refers to a type of iris plant.',
    abstract: 'Multivariate dataset for pattern recognition experiments.',
    task: 'Classification',
    attributeType: 'Real',
    instancesCount: 150,
    featuresCount: 4,
    area: 'Biology',
    year: 1988,
    visibility: 'Public',
    doi: '10.24432/C5630W',
    donatedBy: 'R.A. Fisher',
    citation: 'Fisher, R.A. "The use of multiple measurements in taxonomic problems" Annual Eugenics, 7, Part II, 179-188 (1936).',
    attributes: [
      { name: 'sepal length', type: 'Real', description: 'length of sepal in cm' },
      { name: 'sepal width', type: 'Real', description: 'width of sepal in cm' },
      { name: 'petal length', type: 'Real', description: 'length of petal in cm' },
      { name: 'petal width', type: 'Real', description: 'width of petal in cm' },
      { name: 'class', type: 'Categorical', description: 'Iris Setosa, Iris Versicolour, Iris Virginica' },
    ],
    sampleData: [
      ['5.1', '3.5', '1.4'],
      ['4.9', '3.0', '1.4'],
      ['4.7', '3.2', '1.3'],
      ['4.6', '3.1', '1.5'],
      ['5.0', '3.6', '1.4']
    ]
  },
  {
    id: 'adult',
    name: 'Adult',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bbb9c232fd5e?auto=format&fit=crop&q=80&w=400',
    description: 'Predict whether income exceeds $50K/yr based on census data. Also known as "Census Income" dataset.',
    abstract: 'Extraction was done by Barry Becker from the 1994 Census database.',
    task: 'Classification',
    attributeType: 'Mixed',
    instancesCount: 48842,
    featuresCount: 14,
    area: 'Social Science',
    year: 1996,
    visibility: 'Public',
    doi: '10.24432/C5XW20',
    donatedBy: 'Barry Becker and Ronny Kohavi',
    citation: 'Kohavi, R., "Scaling Up the Accuracy of Naive-Bayes Classifiers: a Decision-Tree Hybrid", Proceedings of the Second International Conference on Knowledge Discovery and Data Mining, 1996.',
    attributes: [
      { name: 'age', type: 'Integer', description: 'continuous' },
      { name: 'workclass', type: 'Categorical', description: 'Private, Self-emp-not-inc, etc.' },
      { name: 'education', type: 'Categorical', description: 'Bachelors, Some-college, etc.' },
      { name: 'marital-status', type: 'Categorical', description: 'Married-civ-spouse, Divorced, etc.' },
    ],
    sampleData: [
      ['39', 'State-gov', 'Bachelors'],
      ['50', 'Self-emp-not-inc', 'Bachelors'],
      ['38', 'Private', 'HS-grad'],
      ['53', 'Private', '11th'],
      ['28', 'Private', 'Bachelors']
    ]
  },
  {
    id: 'wine-quality',
    name: 'Wine Quality',
    imageUrl: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&q=80&w=400',
    description: 'Two datasets are included, related to red and white variants of the Portuguese "Vinho Verde" wine.',
    abstract: 'Predict wine quality based on physicochemical tests.',
    task: 'Regression',
    attributeType: 'Real',
    instancesCount: 4898,
    featuresCount: 12,
    area: 'Business',
    year: 2009,
    visibility: 'Public',
    doi: '10.24432/C56S3T',
    donatedBy: 'Paulo Cortez',
    citation: 'P. Cortez, A. Cerdeira, F. Almeida, T. Matos and J. Reis. Modeling wine preferences by data mining from physicochemical properties. In Decision Support Systems, Elsevier, 47(4):547-553, 2009.',
    attributes: [
      { name: 'fixed acidity', type: 'Real', description: 'amount of tartaric acid' },
      { name: 'volatile acidity', type: 'Real', description: 'amount of acetic acid' },
      { name: 'citric acid', type: 'Real', description: 'amount of citric acid' },
      { name: 'quality', type: 'Integer', description: 'score between 0 and 10 (target)' },
    ],
    sampleData: [
      ['7.4', '0.70', '0.00'],
      ['7.8', '0.88', '0.00'],
      ['7.8', '0.76', '0.04'],
      ['11.2', '0.28', '0.56'],
      ['7.4', '0.70', '0.00']
    ]
  },
  {
    id: 'heart-disease',
    name: 'Heart Disease',
    imageUrl: 'https://images.unsplash.com/photo-1505751172107-573cd87d8534?auto=format&fit=crop&q=80&w=400',
    description: 'This database contains 76 attributes, but all published experiments refer to using a subset of 14 of them.',
    abstract: 'Database used to detect heart disease presence.',
    task: 'Classification',
    attributeType: 'Mixed',
    instancesCount: 303,
    featuresCount: 14,
    area: 'Health',
    year: 1988,
    visibility: 'Public',
    doi: '10.24432/C52P4X',
    donatedBy: 'Andras Janosi, M.D.',
    citation: 'Detrano, R., et al. (1989). International application of a new probability algorithm for the diagnosis of coronary artery disease. American Journal of Cardiology, 64, 304-310.',
    attributes: [
      { name: 'age', type: 'Integer', description: 'age in years' },
      { name: 'sex', type: 'Categorical', description: '1 = male; 0 = female' },
      { name: 'cp', type: 'Categorical', description: 'chest pain type' },
      { name: 'target', type: 'Integer', description: '0 = no disease, 1 = disease' },
    ],
    sampleData: [
      ['63', '1', '1'],
      ['67', '1', '4'],
      ['67', '1', '4'],
      ['37', '1', '3'],
      ['41', '0', '2']
    ]
  },
  {
    id: 'auto-mpg',
    name: 'Auto MPG',
    imageUrl: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=400',
    description: 'The data concerns city-cycle fuel consumption in miles per gallon, to be predicted in terms of 3 multivalued discrete and 5 continuous attributes.',
    abstract: 'Used for predicting fuel efficiency.',
    task: 'Regression',
    attributeType: 'Mixed',
    instancesCount: 398,
    featuresCount: 8,
    area: 'Other',
    year: 1993,
    visibility: 'Public',
    doi: '10.24432/C58C77',
    donatedBy: 'Quinlan, R.',
    citation: 'Quinlan,R. (1993). Combining Instance-Based and Model-Based Learning. In Proceedings on the Tenth International Conference of Machine Learning, 236-243, Morgan Kaufmann.',
    attributes: [
      { name: 'mpg', type: 'Real', description: 'miles per gallon' },
      { name: 'cylinders', type: 'Integer', description: 'number of cylinders' },
      { name: 'displacement', type: 'Real', description: 'engine displacement' },
      { name: 'horsepower', type: 'Real', description: 'engine horsepower' },
    ],
    sampleData: [
      ['18.0', '8', '307.0'],
      ['15.0', '8', '350.0'],
      ['18.0', '8', '318.0'],
      ['16.0', '8', '304.0'],
      ['17.0', '8', '302.0']
    ]
  }
];
