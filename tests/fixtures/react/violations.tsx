const padded = {

  value: 1,
};

const fragment = <><span>one</span><span>two</span></>;

export const Panel = () => <div>{fragment}{padded.value}</div>;
