import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function runTest() {
  console.log('Testing Supabase Connection...');

  // 1. Test fetching properties
  const { data: fetchResult, error: fetchError } = await supabase.from('imoveis').select('*').limit(1);
  if (fetchError) {
    console.error('Error fetching imoveis:', fetchError);
  } else {
    console.log('Successfully fetched imoveis:', fetchResult?.length, 'found');
  }

  // 2. Test inserting a property
  const testImovel = {
    titulo: 'Teste Supabase Script',
    descricao: 'Testando insercao via script',
    tipo: 'casa',
    bairro: 'Teste Bairro',
    cidade: 'Teste Cidade',
    valor: 1000000,
    finalidade: 'venda',
    status: 'disponivel',
    quartos: 2,
    banheiros: 1,
    area: 100,
    vagas: 1,
    imagens: ['https://example.com/test.jpg'],
    destaque: false
  };

  console.log('Testing Insert...');
  const { data: insertResult, error: insertError } = await supabase.from('imoveis').insert(testImovel).select().single();
  
  if (insertError) {
    console.error('Error inserting imovel (Possible RLS issue?):', insertError);
  } else {
    console.log('Successfully inserted imovel:', insertResult.id);
    
    // Clean up
    await supabase.from('imoveis').delete().eq('id', insertResult.id);
    console.log('Cleaned up test imovel.');
  }

  // 3. Test Storage Bucket
  console.log('Testing Storage Bucket upload...');
  const fileContent = 'Hello World Base64'; // dummy content
  const fileName = 'test-script-' + Date.now() + '.txt';
  
  const { data: uploadResult, error: uploadError } = await supabase.storage
    .from('imoveis-imagens')
    .upload(fileName, fileContent, { contentType: 'text/plain' });

  if (uploadError) {
    console.error('Error uploading to imoveis-imagens bucket (Does it exist? Is it public?):', uploadError);
  } else {
    console.log('Successfully uploaded to imoveis-imagens:', uploadResult.path);
    // Clean up
    await supabase.storage.from('imoveis-imagens').remove([fileName]);
    console.log('Cleaned up test file.');
  }
}

runTest();
