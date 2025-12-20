const processDataReturn = async function (res) {
  let data;
  try {
    data = await res.json();
  } catch (error) {
    throw new Error('An unexpected error occured.');
  }

  if (!res.ok) throw data;
  return data;
};

export default processDataReturn;
