window.PUBLIC_BASE_URL = "https://anadisigant.github.io/quemSouEu_LIBRAS/";

window.VIDEO_GRUPOS = [
  {
    "id": "nome",
    "rotulo": "Nome",
    "titulo": "Nome em Libras",
    "subtitulo": "Identificação do componente",
    "instrucao": "Observe o sinal em Libras que identifica este componente.",
    "cor": "lilas"
  },
  {
    "id": "descricao",
    "rotulo": "Descrição",
    "titulo": "Descrição em Libras",
    "subtitulo": "Características e função",
    "instrucao": "Observe a explicação em Libras sobre as características e a função do componente.",
    "cor": "verde"
  },
  {
    "id": "uso",
    "rotulo": "Uso",
    "titulo": "Uso em Libras",
    "subtitulo": "Situação prática de utilização",
    "instrucao": "Observe em Libras um exemplo prático de uso deste componente no dia a dia.",
    "cor": "pessego"
  }
];

window.CATEGORIAS_TABULEIRO = [
  { "id": "entrada", "nome": "Entrada", "cor": "azul" },
  { "id": "processamento", "nome": "Processamento", "cor": "lilas" },
  { "id": "armazenamento", "nome": "Armazenamento", "cor": "verde" },
  { "id": "saida", "nome": "Saída", "cor": "amarelo" },
  { "id": "interconexao", "nome": "Interconexão", "cor": "rosa" },
  { "id": "energia", "nome": "Energia", "cor": "pessego" },
  { "id": "refrigeracao", "nome": "Refrigeração", "cor": "ciano" }
];

window.CARTOES = [
  {
    "id": "01",
    "nome": "Processador (CPU)",
    "simbolo": "circulo",
    "categoria": "Processamento",
    "categoriaId": "processamento",
    "frasesCartao": {
      "funcao": "Executar instruções e cálculos.",
      "uso": "Usar a calculadora."
    },
    "videos": {
      "nome": "https://drive.google.com/file/d/1ixpmqklGGhI9pMlk3_s5rCL243IfnJqM/view?usp=drive_link",
      "descricao": "https://drive.google.com/file/d/1p27nbjtSB5PLfVLCNPZ3wTXbawG20qS5/view?usp=drive_link",
      "uso": "https://drive.google.com/file/d/1IHK-K-PK80YugEXVwqVLzzGAgWUQd8SY/view?usp=drive_link"
    }
  },
  {
    "id": "02",
    "nome": "Memória RAM",
    "simbolo": "quadrado",
    "categoria": "Armazenamento Temporário",
    "categoriaId": "armazenamento",
    "frasesCartao": {
      "funcao": "Guardar dados temporários dos programas.",
      "uso": "Abrir vários programas."
    },
    "videos": {
      "nome": "https://drive.google.com/file/d/1rYiTXPP691s2wcd12ZjA9YpEcBZ6OM7j/view?usp=drive_link",
      "descricao": "https://drive.google.com/file/d/1AwbWzwfWGPNsGn0tFbfugqrPbR6Kkz3S/view?usp=drive_link",
      "uso": "https://drive.google.com/file/d/1RVyqu1EFnRMMVfaFCL1-XFL89GGyaYHP/view?usp=drive_link"
    }
  },
  {
    "id": "03",
    "nome": "SSD",
    "simbolo": "losango",
    "categoria": "Armazenamento",
    "categoriaId": "armazenamento",
    "frasesCartao": {
      "funcao": "Guardar arquivos mesmo sem energia.",
      "uso": "Salvar uma fotografia."
    },
    "videos": {
      "nome": "https://drive.google.com/file/d/1NDKRlg10jQDp4emrfDfQSIJAUdmDxHye/view?usp=drive_link",
      "descricao": "https://drive.google.com/file/d/1NYCKouTOugB_n_57OgmE4IqeKyy52HOS/view?usp=drive_link",
      "uso": "https://drive.google.com/file/d/1AbZbZxzmQjYvDXU55AVS0nVeufXJW-k2/view?usp=drive_link"
    }
  },
  {
    "id": "04",
    "nome": "Placa-mãe",
    "simbolo": "circulo",
    "categoria": "Interconexão",
    "categoriaId": "interconexao",
    "frasesCartao": {
      "funcao": "Conectar os componentes.",
      "uso": "Instalar a CPU e a RAM."
    },
    "videos": {
      "nome": "https://drive.google.com/file/d/11d_TAAIvW9Qm7Z4nrJm4rLnxhkEjhfYV/view?usp=drive_link",
      "descricao": "https://drive.google.com/file/d/1Anvx0eM-WSocGbBu2xMhdj03tqR2qmTk/view?usp=drive_link",
      "uso": "https://drive.google.com/file/d/1w1RQY24oN_miXINnHsPxOS0Cc54cYd8p/view?usp=drive_link"
    }
  },
  {
    "id": "05",
    "nome": "Fonte de alimentação",
    "simbolo": "quadrado",
    "categoria": "Energia",
    "categoriaId": "energia",
    "frasesCartao": {
      "funcao": "Fornecer energia elétrica aos componentes.",
      "uso": "Ligar o computador."
    },
    "videos": {
      "nome": "https://drive.google.com/file/d/1hz_oL6ha77cqtN1mFk_2bO-I7q7Kdh-X/view?usp=drive_link",
      "descricao": "https://drive.google.com/file/d/1KV9VD1BZomPQ6ncfUpx9LQ0TSmpDF-K-/view?usp=drive_link",
      "uso": "https://drive.google.com/file/d/1FnmYSmqsS_zvT4Sy3yaHmmQfPYnR09AL/view?usp=drive_link"
    }
  },
  {
    "id": "06",
    "nome": "Placa de vídeo",
    "simbolo": "losango",
    "categoria": "Processamento",
    "categoriaId": "processamento",
    "frasesCartao": {
      "funcao": "Processar imagens e gráficos.",
      "uso": "Exibir gráficos de jogos."
    },
    "videos": {
      "nome": "https://drive.google.com/file/d/1uuDqkE-7XK3nOvxZI-1TfA_zqRS-zYnO/view?usp=drive_link",
      "descricao": "https://drive.google.com/file/d/1CGmtHgtGc7LJ5fAlrt0-ewzCpDnP7Ops/view?usp=drive_link",
      "uso": "https://drive.google.com/file/d/1n3cg8yClNj_D_zmcEvGGSgJ_6GsWASr6/view?usp=drive_link"
    }
  },
  {
    "id": "07",
    "nome": "Cooler",
    "simbolo": "circulo",
    "categoria": "Refrigeração",
    "categoriaId": "refrigeracao",
    "frasesCartao": {
      "funcao": "Dissipar calor dos componentes.",
      "uso": "Resfriar o processador."
    },
    "videos": {
      "nome": "https://drive.google.com/file/d/1I6MpqPLFoO7AP6hJ2osc0F23PRRbr8_c/view?usp=drive_link",
      "descricao": "https://drive.google.com/file/d/1_ySETIgFQPxuxkV-eg2WTz8-GSBkfI77/view?usp=drive_link",
      "uso": "https://drive.google.com/file/d/1PYLwCTKv9Mn5Grgdl1C0utaHIEZnTfz4/view?usp=drive_link"
    }
  },
  {
    "id": "08",
    "nome": "Teclado",
    "simbolo": "quadrado",
    "categoria": "Entrada",
    "categoriaId": "entrada",
    "frasesCartao": {
      "funcao": "Inserir letras, números e comandos.",
      "uso": "Escrever uma pesquisa."
    },
    "videos": {
      "nome": "https://drive.google.com/file/d/1Hu2I5qkqRe6_d5xxQZ6lFv1XQiunVFT2/view?usp=drive_link",
      "descricao": "https://drive.google.com/file/d/1k298p7Xq67uYYZGagcf5Xf59wnBQcOeK/view?usp=drive_link",
      "uso": "https://drive.google.com/file/d/1gfZ1PoM1e3XTkne-qT3Y2QdBTGqXcxQu/view?usp=drive_link"
    }
  },
  {
    "id": "09",
    "nome": "Mouse",
    "simbolo": "losango",
    "categoria": "Entrada",
    "categoriaId": "entrada",
    "frasesCartao": {
      "funcao": "Mover o cursor e selecionar itens.",
      "uso": "Abrir uma pasta."
    },
    "videos": {
      "nome": "https://drive.google.com/file/d/1JlRx3Z-JXfc0n8Ttben11OfKYZYqXHrX/view?usp=drive_link",
      "descricao": "https://drive.google.com/file/d/1Q4FC4L5VAkagtzvoT1Sy-3OA8pmbEheN/view?usp=drive_link",
      "uso": "https://drive.google.com/file/d/15eQC0sU-muu26tHgJCIw8hyg8FdEV-gT/view?usp=drive_link"
    }
  },
  {
    "id": "10",
    "nome": "Monitor",
    "simbolo": "circulo",
    "categoria": "Saída",
    "categoriaId": "saida",
    "frasesCartao": {
      "funcao": "Mostrar informações na tela.",
      "uso": "Visualizar textos e vídeos."
    },
    "videos": {
      "nome": "https://drive.google.com/file/d/1qInTBJbJ_rXeSv9Qpwc3KGSlf2crTTQK/view?usp=drive_link",
      "descricao": "https://drive.google.com/file/d/1ekZkZ2KkuMyjHfxofzQw65bawvCfSatm/view?usp=drive_link",
      "uso": "https://drive.google.com/file/d/1r7LuAkBHMQD6RmBDhelQCjm5l47VcRqc/view?usp=drive_link"
    }
  }
];
